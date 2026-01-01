import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase";
import { Link } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/hologram.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
      setEmail("");
    } catch (err) {
      setError(getErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'No account found with this email address.';
      case 'auth/invalid-email':
        return 'Invalid email address format.';
      case 'auth/too-many-requests':
        return 'Too many requests. Please try again later.';
      default:
        return 'Failed to send reset email. Please try again.';
    }
  };

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, y: 50 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const cardVariants = {
    initial: { scale: 0.9, opacity: 0 },
    animate: { 
      scale: 1, 
      opacity: 1,
      transition: { duration: 0.4, delay: 0.2 }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0A0F1F 0%, #141A34 50%, #1B2448 100%)',
      paddingTop: '100px',
      paddingBottom: '60px'
    }}>
      <Container>
        <Row className="justify-content-center align-items-center min-vh-100">
          <Col lg={5} md={7} sm={9}>
            <motion.div
              variants={containerVariants}
              initial="initial"
              animate="animate"
            >
              {/* Back Button */}
              <motion.div 
                className="mb-4"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Link 
                  to="/login" 
                  className="text-decoration-none d-flex align-items-center"
                  style={{ color: '#7CC9FF', fontSize: '1rem', fontWeight: '500' }}
                >
                  <svg width="16" height="16" className="me-2" fill="currentColor" viewBox="0 0 16 16">
                    <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
                  </svg>
                  Back to Login
                </Link>
              </motion.div>

              <motion.div variants={cardVariants}>
                <Card className="holo-card border-0 shadow-lg"
                      style={{ 
                        background: 'rgba(15, 21, 48, 0.8)', 
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}>
                  {/* Header */}
                  <Card.Header className="border-0 text-center py-4"
                               style={{ 
                                 background: 'linear-gradient(135deg, rgba(124, 201, 255, 0.1), rgba(110, 58, 255, 0.1))',
                                 borderRadius: '20px 20px 0 0'
                               }}>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
                    >
                      <div 
                        className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{
                          width: '80px',
                          height: '80px',
                          background: 'linear-gradient(135deg, #7CC9FF, #6E3AFF)',
                          boxShadow: '0 10px 30px rgba(124, 201, 255, 0.3)'
                        }}
                      >
                        <svg width="32" height="32" fill="white" viewBox="0 0 16 16">
                          <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM5.5 8h5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5z"/>
                        </svg>
                      </div>
                    </motion.div>
                    <h2 className="fw-bold mb-2 holo-glow">Reset Password</h2>
                    <p className="mb-0" style={{ color: '#B8C5D6' }}>
                      Enter your email to receive a password reset link
                    </p>
                  </Card.Header>

                  {/* Body */}
                  <Card.Body className="p-5">
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className="mb-4"
                        >
                          <Alert variant="danger" className="border-0" style={{
                            background: 'rgba(220, 53, 69, 0.1)',
                            color: '#ff6b7a',
                            borderRadius: '12px'
                          }}>
                            <svg width="16" height="16" className="me-2" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293 5.354 4.646z"/>
                            </svg>
                            {error}
                          </Alert>
                        </motion.div>
                      )}

                      {success && (
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          className="mb-4"
                        >
                          <Alert variant="success" className="border-0" style={{
                            background: 'rgba(25, 135, 84, 0.1)',
                            color: '#75D89F',
                            borderRadius: '12px'
                          }}>
                            <svg width="16" height="16" className="me-2" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                            </svg>
                            Password reset email sent! Check your inbox for instructions.
                          </Alert>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {!success ? (
                      <Form onSubmit={handleResetPassword}>
                        {/* Email Field */}
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 }}
                        >
                          <Form.Group className="mb-4">
                            <Form.Label className="fw-semibold mb-2" style={{ color: '#E8F4FD' }}>
                              Email Address
                            </Form.Label>
                            <InputGroup>
                              <InputGroup.Text style={{
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRight: 'none',
                                color: '#7CC9FF'
                              }}>
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4Zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1H2Zm13 2.383-4.708 2.825L15 11.105V5.383Zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741ZM1 11.105l4.708-2.897L1 5.383v5.722Z"/>
                                </svg>
                              </InputGroup.Text>
                              <Form.Control
                                type="email"
                                placeholder="Enter your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={{
                                  background: 'rgba(255, 255, 255, 0.05)',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                  borderLeft: 'none',
                                  color: '#E8F4FD',
                                  fontSize: '1rem',
                                  padding: '12px 16px'
                                }}
                              />
                            </InputGroup>
                            <Form.Text style={{ color: '#B8C5D6', fontSize: '0.875rem' }}>
                              We'll send you an email with instructions to reset your password.
                            </Form.Text>
                          </Form.Group>
                        </motion.div>

                        {/* Submit Button */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            type="submit"
                            size="lg"
                            disabled={loading}
                            className="w-100 fw-bold py-3 mb-4"
                            style={{
                              background: loading 
                                ? 'rgba(124, 201, 255, 0.3)' 
                                : 'linear-gradient(135deg, #7CC9FF, #6E3AFF)',
                              border: 'none',
                              borderRadius: '12px',
                              fontSize: '1.1rem',
                              boxShadow: '0 8px 25px rgba(124, 201, 255, 0.3)',
                              transition: 'all 0.3s ease'
                            }}
                          >
                            {loading ? (
                              <>
                                <div className="spinner-border spinner-border-sm me-2" role="status">
                                  <span className="visually-hidden">Loading...</span>
                                </div>
                                Sending Email...
                              </>
                            ) : (
                              <>
                                <svg width="20" height="20" className="me-2" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M.05 3.555A2 2 0 0 1 2 2h12a2 2 0 0 1 1.95 1.555L8 8.414.05 3.555ZM0 4.697v7.104l5.803-3.558L0 4.697ZM6.761 8.83l-6.57 4.027A2 2 0 0 0 2 14h12a2 2 0 0 0 1.808-1.144l-6.57-4.027L8 9.586l-1.239-.757Zm3.436-.586L16 11.801V4.697l-5.803 3.546Z"/>
                                </svg>
                                Send Reset Link
                              </>
                            )}
                          </Button>
                        </motion.div>
                      </Form>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-4"
                      >
                        <div 
                          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                          style={{
                            width: '100px',
                            height: '100px',
                            background: 'linear-gradient(135deg, #75D89F, #198754)',
                            boxShadow: '0 10px 30px rgba(117, 216, 159, 0.3)'
                          }}
                        >
                          <svg width="48" height="48" fill="white" viewBox="0 0 16 16">
                            <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
                          </svg>
                        </div>
                        <h4 className="fw-bold mb-2" style={{ color: '#E8F4FD' }}>Email Sent!</h4>
                        <p style={{ color: '#B8C5D6' }}>
                          Check your email inbox for password reset instructions.
                        </p>
                        <Link 
                          to="/login"
                          className="btn btn-outline-primary mt-3 px-4 py-2"
                          style={{
                            borderColor: '#7CC9FF',
                            color: '#7CC9FF',
                            borderRadius: '10px',
                            fontWeight: '600'
                          }}
                        >
                          Return to Login
                        </Link>
                      </motion.div>
                    )}

                    {/* Divider */}
                    <div className="text-center mt-4">
                      <p className="mb-0" style={{ color: '#B8C5D6' }}>
                        Remember your password?{' '}
                        <Link 
                          to="/login" 
                          className="text-decoration-none fw-semibold"
                          style={{ color: '#7CC9FF' }}
                        >
                          Sign In
                        </Link>
                      </p>
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            </motion.div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
