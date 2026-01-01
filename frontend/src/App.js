// App.js
import React, { useState, useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import axios from "axios"; 

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Landing from "./pages/Landing";
import PhishingLanding from "./pages/home";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import About from "./pages/About";
import Features from "./pages/Features";
import Contact from "./pages/Contact";
import NavbarComponent from "./components/navbar";

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // --- Data Management State for Dashboard/Profile ---
    const [emails, setEmails] = useState([]);
    const cacheRef = useRef(null);
    
    // --- AUTH useEffect (Keep this as is) ---
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    // --- EMAIL FETCHING LOGIC (Copied from Dashboard.jsx) ---
    const fetchEmails = async (firstLoad = false) => {
        const userEmail = user?.email;
        if (!userEmail) return;
        
        try {
            const res = await axios.get(`http://209.38.120.178:5000/api/emails/${userEmail}`);
            const newData = res.data || [];

            if (JSON.stringify(newData) !== JSON.stringify(cacheRef.current)) {
                cacheRef.current = newData;
                setEmails(newData);
            }
        } catch (err) {
            console.error("Error fetching emails in App.js:", err);
        }
    };
    
    // --- DATA FETCHING useEffect (Runs only when user.email is available) ---
    useEffect(() => {
        if (!user || !user.email) return;

        fetchEmails(true);

        const interval = setInterval(() => fetchEmails(false), 8000);
        return () => clearInterval(interval);
    // Include user.email to trigger fetching when the user logs in
    }, [user?.email]); 

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100" style={{ background: "linear-gradient(135deg, #0A0F1F, #141A34, #1B2448)" }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <Router>
            <NavbarComponent user={user} />
            <Routes>
                {/* Standard Routes */}
                <Route path="/" element={<PhishingLanding />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/home" element={<PhishingLanding />} />
                <Route path="/about" element={<About />} />
                <Route path="/features" element={<Features />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/landing" element={<Landing />} />
                
                {/* Routes Passing Data and Refresh Function */}
                <Route 
                    path="/dashboard" 
                    element={<Dashboard 
                                userEmail={user?.email} 
                                emails={emails} 
                                fetchEmails={fetchEmails} 
                             />} 
                />
                <Route 
                    path="/profile" 
                    element={<Profile 
                                emails={emails} 
                                onDataRefresh={fetchEmails} 
                             />} 
                />
            </Routes>
        </Router>
    );
}

export default App;