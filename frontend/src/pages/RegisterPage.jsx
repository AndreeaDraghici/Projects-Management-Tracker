import React, { useState } from 'react'
import {
  Box, Paper, TextField, Button, Typography, Alert, CircularProgress, Link
} from '@mui/material'
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined'
import axios from 'axios'
import { useNavigate, Link as RouterLink } from 'react-router-dom'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '', password: '', password2: '',
    email: '', first_name: '', last_name: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (form.password !== form.password2) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await axios.post('/api/register/', {
        username: form.username,
        password: form.password,
        email: form.email,
        first_name: form.first_name,
        last_name: form.last_name,
      })
      setSuccess('Account created! You can now sign in.')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1565c0 0%, #0288d1 100%)',
      }}
    >
      <Paper elevation={6} sx={{ p: 5, width: 440, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Box sx={{ bgcolor: 'primary.main', borderRadius: '50%', p: 1.5, mb: 1, color: 'white' }}>
            <PersonAddOutlinedIcon />
          </Box>
          <Typography variant="h5" fontWeight={700}>Create Account</Typography>
          <Typography variant="body2" color="text.secondary">Tasks Management and Tracking System</Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth label="First Name" name="first_name" margin="normal"
              value={form.first_name} onChange={handleChange}
            />
            <TextField
              fullWidth label="Last Name" name="last_name" margin="normal"
              value={form.last_name} onChange={handleChange}
            />
          </Box>
          <TextField
            fullWidth label="Username" name="username" margin="normal" required
            value={form.username} onChange={handleChange}
            autoFocus autoComplete="username"
          />
          <TextField
            fullWidth label="Email" name="email" type="email" margin="normal"
            value={form.email} onChange={handleChange}
            autoComplete="email"
          />
          <TextField
            fullWidth label="Password" name="password" type="password" margin="normal" required
            value={form.password} onChange={handleChange}
            autoComplete="new-password"
            helperText="At least 6 characters"
          />
          <TextField
            fullWidth label="Confirm Password" name="password2" type="password" margin="normal" required
            value={form.password2} onChange={handleChange}
            autoComplete="new-password"
          />
          <Button
            type="submit" fullWidth variant="contained" size="large"
            sx={{ mt: 3, mb: 2, py: 1.5 }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
          </Button>
        </Box>

        <Typography variant="body2" align="center" color="text.secondary">
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" underline="hover" fontWeight={600}>
            Sign in
          </Link>
        </Typography>
      </Paper>
    </Box>
  )
}
