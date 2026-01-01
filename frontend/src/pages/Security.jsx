import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import "../styles/hologram.css";

const Security = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: "easeOut" }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = process.env.PUBLIC_URL + "/Application Files.zip";
    link.download = "Application Files.zip";
    link.click();
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0A0F1F 0%, #141A34 50%, #1B2448 100%)",
      paddingTop: "100px",
      paddingBottom: "60px"
    }}>
      <Container>
        <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.12 } } }}>
          <Row className="mb-4">
            <Col className="text-center">
              <motion.h1 variants={fadeInUp} className="display-4 fw-bold holo-glow mb-3" style={{ color: "#E8F4FD" }}>
                Security & Deployment
              </motion.h1>
              <motion.p variants={fadeInUp} className="lead" style={{ color: "#B8C5D6", maxWidth: "900px", margin: "0 auto" }}>
                Security is the foundation — read how PhishShield protects models, data and infrastructure in on-prem deployments.
              </motion.p>
            </Col>
          </Row>

          <Row className="g-4 mb-4">
            <Col lg={4}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0 h-100" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#7CC9FF", fontWeight: 700 }}>Infrastructure Hardening</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      Disk encryption (LUKS), minimal OS install, container isolation, image signing, and CI vulnerability scans before deployment.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={4}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0 h-100" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#6E3AFF", fontWeight: 700 }}>Data Protection</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      TLS/mTLS, DB encryption, PII redaction, ephemeral storage for attachments, and configurable retention policies.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={4}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0 h-100" style={{ background: "rgba(15,21,48,0.7)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#00A4FF", fontWeight: 700 }}>Model Security</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      Model signing, ONNX for optimized local inference, restricted model file permissions, and optional differential privacy for training.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          <Row className="g-4 mb-4">
            <Col lg={6}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.65)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#FFB86C", fontWeight: 700 }}>Access Control & Auditing</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      RBAC for admins, MFA, audit logs with immutable write-once options, and alerting hooks for SIEM integration.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>

            <Col lg={6}>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.65)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#FF6B6B", fontWeight: 700 }}>Incident Response</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      Playbooks for isolation, key rotation, model integrity checks, and an emergency rollback plan for quick recovery.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          <Row className="mb-5">
            <Col>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card border-0" style={{ background: "rgba(15,21,48,0.6)", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#E8F4FD", fontWeight: 700 }}>Deployment Options</h5>
                    <p style={{ color: "#B8C5D6" }}>
                      On-prem single-tenant VM, Kubernetes via Helm chart, or air-gapped hardware appliances for highest assurance environments.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

          {/* CTA */}
          <Row>
            <Col>
              <motion.div variants={fadeInUp}>
                <Card className="holo-card text-center border-0" style={{ background: "linear-gradient(135deg, rgba(110,58,255,0.06), rgba(0,164,255,0.04))", backdropFilter: "blur(15px)" }}>
                  <Card.Body className="p-4">
                    <h5 style={{ color: "#E8F4FD" }}>Ready to deploy securely?</h5>
                    <div className="d-flex gap-3 justify-content-center mt-3">
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button onClick={handleDownload} className="btn-primary-hero">Download</Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button as="a"
                                href="https://drive.google.com/file/d/1T6woe-TIHJcyCsZydVLD-YRmVPQeVxru/view?usp=sharing"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary-hero">
                          Deployment Demo
                        </Button>
                      </motion.div>
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          </Row>

        </motion.div>
      </Container>
    </div>
  );
};

export default Security;
