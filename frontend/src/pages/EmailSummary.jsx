import { Container, Row, Col, Card, Button, Form, Badge, Table, ListGroup, Modal } from "react-bootstrap";
import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { Doughnut, Bar, Line } from "react-chartjs-2";
import "chart.js/auto";
import { fuzzyRisk } from './FuzzyRisk';

const exportPDF = async () => {
  const jsPDF = (await import("jspdf")).default;
  const html2canvas = (await import("html2canvas")).default;

  const pdf = new jsPDF("p", "mm", "a4");
  const dashboard = document.getElementById("dashboard-root");
  if (!dashboard) return alert("Dashboard container missing.");

  const canvas = await html2canvas(dashboard, { scale: 2 });
  const imgData = canvas.toDataURL("image/png");

  const imgWidth = 210;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
  pdf.save("email-security-report.pdf");
};

const stopwords = [
  "the", "is", "in", "and", "to", "a", "of", "for", "on", "with", "at", "by", "from",
  "an", "be", "this", "that", "as", "or", "it", "are", "was", "you", "your", "have", "i", "we", "me"
];

const parseDateSafe = (s) => {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};
const getEmailDate = (e) => parseDateSafe(e.date) || parseDateSafe(e.receivedAt) || parseDateSafe(e.createdAt) || parseDateSafe(e.timestamp) || null;
function optimizeRiskWeights(samples) {
  let population = Array.from({ length: 10 }, () => ({
    conf: Math.random() * 50 + 20,
    urls: Math.random() * 20 + 5,
    words: Math.random() * 10 + 3,
    sender: Math.random() * 8 + 2,
  }));

  const fitness = (w) => {
    return samples.reduce((score, e) => {
      const target = e.prediction;
      const pred =
        e.confidence * w.conf +
        e.phishUrls * w.urls +
        e.flaggedWords * w.words +
        e.senderPhish * w.sender;
      return score + (target === 1 && pred > 50 ? 1 : 0);
    }, 0);
  };

  for (let gen = 0; gen < 15; gen++) {
    population.sort((a, b) => fitness(b) - fitness(a));
    const [p1, p2] = population;

    const child = {
      conf: (p1.conf + p2.conf) / 2 + (Math.random() - 0.5) * 5,
      urls: (p1.urls + p2.urls) / 2 + (Math.random() - 0.5) * 2,
      words: (p1.words + p2.words) / 2 + (Math.random() - 0.5) * 1,
      sender: (p1.sender + p2.sender) / 2 + (Math.random() - 0.5) * 1,
    };
    population[population.length - 1] = child;
  }

  return population[0]; 
}
function computeRiskScore(email, senderPhishCount = 0) {
  let score = 0;
  const conf = Math.max(0, Math.min(1, email.confidence || 0));
  score += conf * 45; // strong weight
  const phishingUrlCount = (email.urls || []).filter(u => u.prediction === 1).length;
  score += Math.min(phishingUrlCount * 12, 30);
  const flaggedWords = ["urgent", "verify", "password", "account", "login", "confirm", "update", "invoice", "payment", "bank", "suspended", "security"];
  const subj = (email.subject || "").toLowerCase();
  const found = flaggedWords.reduce((acc, w) => acc + (subj.includes(w) ? 1 : 0), 0);
  score += Math.min(found * 5, 10);
  score += Math.min(senderPhishCount * 3, 15);
  if ((email.attachments || []).some(a => /\.(exe|scr|bat|js|jar|cmd|vbs)$/i.test(a.filename || ""))) {
    score += 8;
  }
  return Math.round(Math.min(score, 100));
}

function scoreBadge(score) {
  if (score >= 80) return { variant: "danger", text: `${score} (High)` };
  if (score >= 50) return { variant: "warning", text: `${score} (Med)` };
  return { variant: "success", text: `${score} (Low)` };
}
const categoryMatchers = {
  "Banking / Payment": ["bank", "payment", "invoice", "transaction", "billing"],
  "Account / Login": ["login", "account", "verify", "password", "signin", "credentials"],
  "Delivery / Parcel": ["delivery", "shipment", "tracking", "parcel", "order"],
  "Offer / Promotion": ["offer", "discount", "coupon", "deal", "free"],
  "Crypto / Investment": ["bitcoin", "crypto", "wallet", "transfer", "exchange"],
  "General Scam": ["prize", "won", "congratulations", "claim", "urgent"]
};
function tuneCategoryThreshold() {
  let temp = 1.0, threshold = 1,best = threshold;

  const energy = (t) => Math.abs(2 - t); // we want threshold ~2 for accuracy

  for (let i = 0; i < 30; i++) {
    const newT = threshold + (Math.random() > 0.5 ? 1 : -1);
    if (newT < 1 || newT > 4) continue;

    const delta = energy(newT) - energy(threshold);
    if (delta < 0 || Math.random() < Math.exp(-delta / temp)) {
      threshold = newT;
      if (energy(threshold) < energy(best)) best = threshold;
    }
    temp *= 0.95;
  }
  return best;
}

const CATEGORY_THRESHOLD = tuneCategoryThreshold();
function detectCategory(subject, urls = []) {
  const s = (subject || "").toLowerCase();
  for (const [cat, keywords] of Object.entries(categoryMatchers)) {
    for (const kw of keywords) if (keywords.filter(kw => s.includes(kw)).length >= CATEGORY_THRESHOLD)
      return cat;
  }
  return "Other";
}

const SAVED_FILTERS_KEY = "email_dashboard_saved_filters_v1";
const USER_BEHAVIOR_KEY = "email_dashboard_user_behavior_v1";

export default function EmailSummary({ emails = [], onRequestRefresh = null }) {
  const [localEmails, setLocalEmails] = useState(null);
  const sourceEmails = localEmails || emails;

  const [search, setSearch] = useState("");
  const [savedFilterName, setSavedFilterName] = useState("");
  const [savedFilters, setSavedFilters] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SAVED_FILTERS_KEY) || "[]"); } catch { return []; }
  });
  const [selectedFilterIndex, setSelectedFilterIndex] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshIntervalSec, setRefreshIntervalSec] = useState(10);

  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState([]);

  const [urlModal, setUrlModal] = useState({ open: false, url: null, details: null });
  const [userBehavior, setUserBehavior] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_BEHAVIOR_KEY) || "{}"); } catch { return {}; }
  });

  const bumpBehavior = (k) => {
    setUserBehavior(prev => {
      const next = { ...prev, [k]: (prev[k] || 0) + 1 };
      localStorage.setItem(USER_BEHAVIOR_KEY, JSON.stringify(next));
      return next;
    });
  };

  const persistSavedFilters = (arr) => {
    setSavedFilters(arr);
    localStorage.setItem(SAVED_FILTERS_KEY, JSON.stringify(arr));
  };

  const applySavedFilter = (f) => {
    if (!f) return;
    setSearch(f.q || "");
    setSelectedFilterIndex(savedFilters.indexOf(f));
  };

  const applyQuick = (type) => {
    if (type === "high-risk") setSearch("risk:high");
    if (type === "today") setSearch("date:today");
    if (type === "with-urls") setSearch("has:urls");
    if (type === "with-attachments") setSearch("has:attachments");
  };

  const matchesSearch = (e, q) => {
    if (!q) return true;
    const s = q.toLowerCase().trim();
    if (s.startsWith("risk:")) {
      const val = s.split(":")[1];
      const score = e._riskScore ?? e.riskScore ?? 0;
      if (val === "high") return score >= 80;
      if (val === "med") return score >= 50 && score < 80;
      if (val === "low") return score < 50;
      return false;
    }
    if (s === "date:today") {
      const d = getEmailDate(e);
      if (!d) return false;
      const now = new Date();
      return d.toDateString() === now.toDateString();
    }
    if (s === "has:urls") return (e.urls || []).length > 0;
    if (s === "has:attachments") return (e.attachments || []).length > 0;
    if (s.startsWith("sender:")) return (e.sender || "").toLowerCase().includes(s.slice(7));
    if (s.startsWith("domain:")) {
      const d = s.slice(7);
      return (e.urls || []).some(u => (u.url || "").toLowerCase().includes(d));
    }
    // generic
    return ((e.subject || "") + " " + (e.sender || "") + " " + (e.urls || []).map(u => u.url).join(" ")).toLowerCase().includes(s);
  };

  const filtered = useMemo(() => {
    const senderCounts = {};
    sourceEmails.forEach(e => {
      const s = e.sender || "unknown";
      senderCounts[s] = senderCounts[s] || { phishing: 0, total: 0 };
      if (e.prediction === 1) senderCounts[s].phishing++;
      senderCounts[s].total++;
    });

    const enriched = sourceEmails.map(e => {
      const senderPhish = (senderCounts[e.sender] && senderCounts[e.sender].phishing) || 0;
      const risk = computeRiskScore(e, senderPhish);
      const category = detectCategory(e.subject, (e.urls || []).map(u => u.url || ""));
      return { ...e, _riskScore: risk, _category: category };
    });

    const out = enriched.filter(e => matchesSearch(e, search));
    return out;
  }, [sourceEmails, search]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const phishingEmails = filtered.filter(e => e.prediction === 1);
    const phishingCount = phishingEmails.length;
    const clean = total - phishingCount;

    const urlStats = { total: 0, phishing: 0 };
    filtered.forEach(e => (e.urls || []).forEach(u => {
      urlStats.total++;
      if (u.prediction === 1) urlStats.phishing++;
    }));

    const senderCounts = {};
    filtered.forEach(e => {
      const s = e.sender || "unknown";
      senderCounts[s] = senderCounts[s] || { phishing: 0, total: 0 };
      if (e.prediction === 1) senderCounts[s].phishing++;
      senderCounts[s].total++;
    });
    const sortedPhishingSenders = Object.entries(senderCounts).map(([s, v]) => [s, v.phishing, v.total])
      .filter(([s, p]) => p > 0).sort((a, b) => b[1] - a[1]).slice(0, 10);

    const senderReputation = {};
    Object.entries(senderCounts).forEach(([s, v]) => {
      if (v.phishing >= 3) senderReputation[s] = "danger";
      else if (v.phishing > 0) senderReputation[s] = "suspicious";
      else senderReputation[s] = "trusted";
    });
    const domainCounts = {};
    phishingEmails.forEach(e => (e.urls || []).forEach(u => {
      try {
        const host = new URL(u.url).hostname;
        domainCounts[host] = (domainCounts[host] || 0) + 1;
      } catch { }
    }));
    const sortedDomains = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const wordFreq = {};
    phishingEmails.forEach(e => {
      const words = (e.subject || "").toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/);
      words.forEach(w => {
        if (!stopwords.includes(w) && w.length > 2) wordFreq[w] = (wordFreq[w] || 0) + 1;
      });
    });
    const commonWords = Object.entries(wordFreq).sort((a, b) => b[1] - a[1]).slice(0, 12);

    const dayCounts = Array(7).fill(0);
    const hourCounts = Array(24).fill(0);
    const heat = Array.from({ length: 7 }, () => Array(24).fill(0));
    phishingEmails.forEach(e => {
      const d = getEmailDate(e);
      if (!d) return;
      dayCounts[d.getDay()]++;
      hourCounts[d.getHours()]++;
      heat[d.getDay()][d.getHours()]++;
    });

    const trendMap = {};
    phishingEmails.forEach(e => {
      const d = getEmailDate(e);
      if (!d) return;
      const key = d.toISOString().slice(0, 10);
      trendMap[key] = (trendMap[key] || 0) + 1;
    });
    const trendLabels = Object.keys(trendMap).sort();
    const trendData = trendLabels.map(l => trendMap[l]);

    const confBins = Array(10).fill(0);
    phishingEmails.forEach(e => {
      const c = Math.min(Math.floor((e.confidence || 0) * 10), 9);
      confBins[c]++;
    });

    const recent = [...filtered].sort((a, b) => {
      const da = getEmailDate(a)?.getTime() || 0;
      const db = getEmailDate(b)?.getTime() || 0;
      return db - da;
    }).slice(0, 12).map(e => ({ ...e, _riskScore: e._riskScore }));

    const attachmentsList = [];
    filtered.forEach(e => (e.attachments || []).forEach(a => attachmentsList.push({ ...a, emailId: e._id || e.id, sender: e.sender })));
    const attachmentTypes = attachmentsList.reduce((acc, a) => {
      const ext = (a.filename || "").split(".").pop()?.toLowerCase() || "unknown";
      acc[ext] = (acc[ext] || 0) + 1;
      return acc;
    }, {});
    const suspiciousAttachmentCount = attachmentsList.filter(a => /\.(exe|scr|bat|js|jar|cmd|vbs)$/i.test(a.filename || "")).length;

    const userRisk = Math.min(100, Math.round((phishingCount / Math.max(1, total)) * 70 + (statsFromLocalBehavior(userBehavior).penalty || 0)));

    return {
      total, phishingCount, clean, urlStats,
      sortedPhishingSenders, senderReputation, sortedDomains, commonWords,
      dayCounts, hourCounts: hourCounts, heat, trendLabels, trendData, confBins,
      recentWithRisk: recent, attachmentsList, attachmentTypes, suspiciousAttachmentCount
    };
  }, [filtered, userBehavior]);

  function statsFromLocalBehavior(b) {
    const marked = b?.markedSafe || 0;
    const reported = b?.reported || 0;
    const penalty = Math.min(20, Math.round((marked / Math.max(1, reported + marked)) * 20));
    return { marked, reported, penalty };
  }

  const pieData = useMemo(() => ({
    labels: ["Phishing", "Clean"],
    datasets: [{ data: [stats.phishingCount || 0, stats.clean || 0], backgroundColor: ["#ff4d4d", "#4dff88"] }]
  }), [stats.phishingCount, stats.clean]);

  const dayChartData = useMemo(() => ({
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [{ label: "Phishing", data: stats.dayCounts || [], backgroundColor: "#ff704d" }]
  }), [stats.dayCounts]);

  const hourChartData = useMemo(() => ({
    labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    datasets: [{
      label: "Phishing (hour)",
      data: stats.hourCounts || [],
      backgroundColor: "#ff8f66"
    }]
  }), [stats.hourCounts]);
  const trendChartData = useMemo(() => ({
    labels: stats.trendLabels || [],
    datasets: [{
      label: "Phishing (daily)",
      data: stats.trendData || [],
      borderColor: "#ff4d4d",
      backgroundColor: "rgba(255,77,77,0.12)",
      fill: true,
      tension: 0.25
    }]
  }), [stats.trendLabels, stats.trendData]);

  const confChart = useMemo(() => ({
    labels: Array.from({ length: 10 }, (_, i) => `${i * 10}-${i * 10 + 9}%`),
    datasets: [{ label: "Confidence", data: stats.confBins || [], backgroundColor: "#ffb84d" }]
  }), [stats.confBins]);
  const hillClimbThreshold = (weeklyCounts) => {
    let best = 1.2;
    let bestScore = 0;

    for (let step = 0; step < 20; step++) {
      let candidate = best + (Math.random() * 0.4 - 0.2);
      candidate = Math.max(1.0, Math.min(2.5, candidate));

      const avg = weeklyCounts.reduce((a, b) => a + b, 0) / weeklyCounts.length;
      const score = avg * candidate;

      if (score > bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    return best;
  };

  const alerts = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayCount =
      stats.trendLabels.indexOf(today) >= 0
        ? stats.trendData[stats.trendLabels.indexOf(today)]
        : 0;

    const weeklyCounts = stats.trendData.slice(-7);
    const weeklyAvg = weeklyCounts.length
      ? weeklyCounts.reduce((a, b) => a + b, 0) / weeklyCounts.length
      : 0;

    const thresholdMultiplier = hillClimbThreshold(weeklyCounts);
    const spike = todayCount > weeklyAvg * thresholdMultiplier;

    return { todayCount, weeklyAvg, thresholdMultiplier, spike };
  }, [stats.trendLabels, stats.trendData]);
  const markSafe = async (emailId) => {
    setLocalEmails(prev => {
      const src = prev || emails;
      const next = src.map(e => e._id === emailId || e.id === emailId ? { ...e, prediction: 0 } : e);
      return next;
    });
    bumpBehavior("markedSafe");
    try { await axios.post(`/api/emails/${emailId}/mark-safe`); } catch (err) { console.error(err); setLocalEmails(null); }
  };
  const reportEmail = async (emailId) => {
    setLocalEmails(prev => {
      const src = prev || emails;
      const next = src.map(e => e._id === emailId || e.id === emailId ? { ...e, _reported: true } : e);
      return next;
    });
    bumpBehavior("reported");
    try { await axios.post(`/api/emails/${emailId}/report`); } catch (err) { console.error(err); setLocalEmails(null); }
  };  const saveFilter = () => {
    if (!savedFilterName) return alert("Pick a name for saved filter");
    const f = { name: savedFilterName, q: search, created: new Date().toISOString() };
    const arr = [f, ...savedFilters];
    persistSavedFilters(arr);
    setSavedFilterName("");
  };

  const deleteSavedFilter = (idx) => {
    const arr = savedFilters.filter((_, i) => i !== idx);
    persistSavedFilters(arr);
    setSelectedFilterIndex(null);
  };

  useEffect(() => {
    if (!autoRefresh || !onRequestRefresh) return;
    const id = setInterval(() => { onRequestRefresh(); }, Math.max(5000, refreshIntervalSec * 1000));
    return () => clearInterval(id);
  }, [autoRefresh, refreshIntervalSec, onRequestRefresh]);
  const runChat = (text) => {
    const t = (text || "").toLowerCase();
    setChatLog(prev => [...prev, { role: "user", text }]);
    if (t.includes("high risk")) {
      setSearch("risk:high"); setChatLog(prev => [...prev, { role: "assistant", text: "Applied filter: high-risk emails" }]);
    } else if (t.includes("today")) {
      setSearch("date:today"); setChatLog(prev => [...prev, { role: "assistant", text: "Applied filter: today's emails" }]);
    } else if (t.startsWith("show sender ")) {
      const s = t.slice(12);
      setSearch(`sender:${s}`);
      setChatLog(prev => [...prev, { role: "assistant", text: `Filtering by sender: ${s}` }]);
    } else {
      setChatLog(prev => [...prev, { role: "assistant", text: "I can run filters: 'high risk', 'today', 'show sender <x>'" }]);
    }
    setChatInput("");
  };
  
  const phishRatio = stats.phishingCount / Math.max(1, stats.total);
  const falseSafeMarks = userBehavior.markedSafe || 0;
  const userSecurityScore = fuzzyRisk(phishRatio, falseSafeMarks);
  useMemo(() => {
    const total = stats.total || 0;
    const phishingPct = total ? (stats.phishingCount / total) : 0;
    let score = 100 - (phishingPct * 60) - Math.min(stats.suspiciousAttachmentCount || 0, 5) * 4 - (Object.keys(stats.attachmentTypes || {}).length > 8 ? 4 : 0);
    const beh = statsFromLocalBehavior(userBehavior);
    score -= beh.penalty || 0;
    score = Math.round(Math.max(10, Math.min(100, score)));
    return score;
  }, [stats, userBehavior]);
  const heatMax = Math.max(...(stats.heat ? stats.heat.flat() : [1]), 1);
  const heatColor = (v) => {
    if (!v) return "#f3f4f6";
    const ratio = v / heatMax;
    const r = 255;
    const g = Math.round(240 - 160 * ratio);
    const b = Math.round(240 - 200 * ratio);
    return `rgb(${r},${g},${b})`;
  };
  const senderRelations = useMemo(() => {
    const map = {};
    filtered.forEach(e => {
      const s = e.sender || "unknown";
      (e.urls || []).forEach(u => {
        try {
          const h = new URL(u.url).hostname;
          map[s] = map[s] || new Set();
          map[s].add(h);
        } catch { }
      });
    });
    return Object.entries(map).map(([s, set]) => [s, Array.from(set)]);
  }, [filtered]);
  const generateInsight = (stats) => {
    if (stats.phishingCount === 0) return "No phishing activity detected";
    if (stats.phishingCount > stats.clean)
      return "High phishing activity detected. Most of your inbox is sketchy. Stay alert!";
    if (stats.sortedPhishingSenders?.length > 0)
      return `Watch out! Sender "${stats.sortedPhishingSenders[0][0]}" sent the most phishing emails`;

    return "Phishing levels normal. Keep monitoring";
  };

  return (
    <Container fluid className="py-4 px-3" style={{ background: "#f8f9fb" }}>
      <div id="dashboard-root" className="mb-4">
        <Row className="align-items-center mb-4">
          <Col md={6}>
            <h2 className="fw-bold mb-0" style={{ color: "blue" }}>Security Dashboard</h2>
            <div className="text-muted" style={{ fontSize: 14 }}>Live insights & threat analysis</div>
          </Col>
          <Col md={6} className="text-end">
            <Button variant="light" className="me-2 shadow-sm" onClick={exportPDF}>Export PDF</Button>
            <Button variant="primary" className="shadow-sm" onClick={onRequestRefresh}>Refresh</Button>
          </Col>
        </Row>

        <Row className="g-3 mb-4">
          <Col md={2}>
            <Card className="shadow-sm border-0 rounded-3">
              <Card.Body className="text-center">
                <div className="small text-muted">Your Score</div>
                <h3 className="fw-bold mt-1">{userSecurityScore || 0}</h3>
                <div className="text-muted" style={{ fontSize: 12 }}>higher is better</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="shadow-sm border-0 rounded-3 p-2">
              <Card.Body>
                <div className="small text-muted">Quick Filters</div>
                <div className="mt-2 d-flex flex-wrap gap-2">
                  <Button size="sm" variant="danger" onClick={() => applyQuick("high-risk")}>High Risk</Button>
                  <Button size="sm" variant="secondary" onClick={() => applyQuick("today")}>Today</Button>
                  <Button size="sm" variant="info" onClick={() => applyQuick("with-urls")}>URLs</Button>
                  <Button size="sm" variant="dark" onClick={() => applyQuick("with-attachments")}>Attachments</Button>
                </div>
                <div className="d-flex gap-2 mt-3">
                  <Form.Control size="sm" placeholder="Save filter as..." value={savedFilterName} onChange={(e) => setSavedFilterName(e.target.value)} />
                  <Button size="sm" variant="primary" onClick={saveFilter}>Save</Button>
                </div>

                <div className="mt-2" style={{ maxHeight: 90, overflowY: "auto" }}>
                  {savedFilters.map((f, idx) => (
                    <div key={idx} className="d-flex justify-content-between align-items-center small border-bottom py-1">
                      <span>{f.name}</span>
                      <span>
                        <Button size="sm" variant="link" onClick={() => applySavedFilter(f)}>Apply</Button>
                        <Button size="sm" variant="link" onClick={() => deleteSavedFilter(idx)}>Delete</Button>
                      </span>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="shadow-sm border-0 rounded-3">
              <Card.Body>
                <div className="small text-muted">Auto Refresh</div>
                <div className="d-flex align-items-center gap-2 mt-2">
                  <Form.Check type="switch" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
                  <Form.Control size="sm" type="number" value={refreshIntervalSec} onChange={(e) => setRefreshIntervalSec(Number(e.target.value || 5))} style={{ width: 80 }} />
                  <span className="text-muted small">sec</span>
                </div>

                <div className="mt-3">
                  {alerts.spike ? (
                    <Badge bg="danger" className="px-2 py-2">Spike detected: {alerts.todayCount || 0} today</Badge>
                  ) : (
                    <Badge bg="success">No spike</Badge>
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        <Row className="g-3 mb-4">
          <Col md={8}>
            <Form.Control
              className="shadow-sm"
              placeholder="Search emails (risk:high, date:today, sender:x, etc)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Col>
          <Col md={4}>
            <div className="d-flex gap-2">
              <Form.Control className="shadow-sm" placeholder="Ask assistant..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
              <Button variant="primary" onClick={() => runChat(chatInput)}>Ask</Button>
            </div>
            <div className="mt-2 small text-muted" style={{ maxHeight: 60, overflowY: "auto" }}>
              {chatLog.slice(-3).map((c, i) => (
                <div key={i}><b>{c.role}</b>: {c.text}</div>
              ))}
            </div>
          </Col>
        </Row>

        <Row className="g-3 mb-4">
          <Col md={3}><Card className="metric"><Card.Body className="text-center"><div className="small text-muted">Total</div><h4>{stats.total || 0}</h4></Card.Body></Card></Col>
          <Col md={3}><Card className="metric"><Card.Body className="text-center text-danger"><div className="small text-muted">Phishing</div><h4>{stats.phishingCount || 0}</h4></Card.Body></Card></Col>
          <Col md={3}><Card className="metric"><Card.Body className="text-center text-success"><div className="small text-muted">Clean</div><h4>{stats.clean || 0}</h4></Card.Body></Card></Col>
          <Col md={3}><Card className="metric"><Card.Body className="text-center"><div className="small text-muted">URLs</div><h4>{stats.urlStats?.total || 0}</h4><div className="small text-danger">Phishing: {stats.urlStats?.phishing || 0}</div></Card.Body></Card></Col>
        </Row>

        <Row className="g-3 mb-4">
          <Col md={4}><Card className="shadow-sm border-0 rounded-3"><Card.Body><div className="small text-muted mb-3">Breakdown</div><Doughnut data={pieData} /></Card.Body></Card></Col>
          <Col md={4}><Card className="shadow-sm border-0 rounded-3"><Card.Body><div className="small text-muted mb-3">Day of Week</div><Bar data={dayChartData} /></Card.Body></Card></Col>
          <Col md={4}><Card className="shadow-sm border-0 rounded-3"><Card.Body><div className="small text-muted mb-3">Hour of Day</div><Bar data={hourChartData} /></Card.Body></Card></Col>
        </Row>
        <Row className="g-3 mb-4">
          <Col md={8}><Card className="shadow-sm border-0 rounded-3"><Card.Body><div className="small text-muted mb-3">Trend (daily)</div><Line data={trendChartData} /></Card.Body></Card></Col>
          <Col md={4}><Card className="shadow-sm border-0 rounded-3"><Card.Body><div className="small text-muted mb-3">Confidence Distribution</div><Bar data={confChart} /></Card.Body></Card></Col>
        </Row>

        <Row className="mb-4">
          <Col md={12}>
            <Card className="shadow-sm border-0 rounded-3">
              <Card.Body>
                <div className="small text-muted mb-3">Threat Heatmap</div>
                <div className="mt-3 overflow-auto">
                  <table className="heatmap-table w-100">
                    <thead>
                      <tr>
                        <th>Day</th>
                        {Array.from({ length: 24 }, (_, h) => <th key={h}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {(stats.heat || []).map((row, d) => (
                        <tr key={d}>
                          <td><b>{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]}</b></td>
                          {row.map((cell, h) => (
                            <td key={h} style={{ background: heatColor(cell) }}>{cell || ""}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        <Row>
          <Col md={12}>
            <Card className="shadow-sm border-0 rounded-3 mb-5">
              <Card.Body>
                <div className="small text-muted mb-3">Recent Activity</div>
                <ListGroup className="mt-3">
                  {(stats.recentWithRisk || []).map((e, i) => {
                    const badge = scoreBadge(e._riskScore || 0);
                    const dateStr = getEmailDate(e)?.toLocaleString() || "Unknown";

                    return (
                      <ListGroup.Item key={e._id || e.id || i} className="d-flex justify-content-between align-items-center">
                        <div style={{ maxWidth: 700 }}>
                          <div className="fw-bold">{e.subject || "(no subject)"}</div>
                          <div className="small text-muted">{e.sender || "Unknown"} • {dateStr} • {e._category || "Other"}</div>
                        </div>

                        <div className="text-end">
                          <Badge bg={badge.variant} className="me-2">{badge.text}</Badge>
                          {e._reported && <Badge bg="secondary">Reported</Badge>}
                          <div className="mt-2">
                            <Button size="sm" variant="success" className="me-2" onClick={() => markSafe(e._id || e.id)}>Mark Safe</Button>
                            <Button size="sm" variant="outline-danger" onClick={() => reportEmail(e._id || e.id)}>Report</Button>
                          </div>
                        </div>
                      </ListGroup.Item>
                    );
                  })}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      <Modal show={urlModal.open} onHide={() => setUrlModal({ open: false, url: null, details: null })} size="lg">
        <Modal.Header closeButton><Modal.Title>URL Details</Modal.Title></Modal.Header>
        <Modal.Body>
          <div><b>URL:</b> {urlModal.url}</div>
          <div className="mt-2">
            <b>Domain:</b> {urlModal.details?.domain}<br />
            <b>Path:</b> {urlModal.details?.path}<br />
            <b>Suspicious:</b> {urlModal.details?.suspicious ? <Badge bg="danger">Yes</Badge> : <Badge bg="success">No</Badge>}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setUrlModal({ open: false, url: null, details: null })}>Close</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}