import React from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Box, IconButton, Tooltip, Avatar, Typography, Stack, Divider
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import AccountTreeIcon from '@mui/icons-material/AccountTree'
import BugReportIcon from '@mui/icons-material/BugReport'
import ViewKanbanIcon from '@mui/icons-material/ViewKanban'
import LogoutIcon from '@mui/icons-material/Logout'
import TrackChangesIcon from '@mui/icons-material/TrackChanges'
import HelpOutlineIcon from '@mui/icons-material/HelpOutline'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

const DRAWER_WIDTH = 252

const NAV_ITEMS = [
  { label: 'Dashboard',  path: '/dashboard',  icon: <DashboardIcon fontSize="small" /> },
  { label: 'Kanban',     path: '/kanban',      icon: <ViewKanbanIcon fontSize="small" /> },
  { label: 'Backlog',    path: '/backlog',     icon: <AccountTreeIcon fontSize="small" /> },
  { label: 'Work Items', path: '/workitems',   icon: <BugReportIcon fontSize="small" /> },
  { label: 'User Guide', path: '/guide',       icon: <HelpOutlineIcon fontSize="small" /> },
]

const ROLE_COLOR = { Admin: '#f87171', Manager: '#fbbf24', Developer: '#34d399' }

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U'

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f1f5f9' }}>
      {/* ── Sidebar ── */}
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
            border: 'none',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Logo */}
        <Box sx={{ px: 2.5, pt: 3, pb: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{
              width: 38, height: 38, borderRadius: 2.5,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(99,102,241,0.5)',
            }}>
              <TrackChangesIcon sx={{ color: 'white', fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="body1" fontWeight={800} sx={{ color: 'white', lineHeight: 1.1, letterSpacing: '-0.3px' }}>
               Tasks Management
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.38)', lineHeight: 1, fontSize: 10 }}>
                Project Tracking System
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)', mx: 2 }} />

        {/* Nav */}
        <Box sx={{ px: 1.5, pt: 2, flex: 1 }}>
          <Typography variant="caption" sx={{
            color: 'rgba(255,255,255,0.28)', px: 1.5, mb: 1, display: 'block',
            textTransform: 'uppercase', letterSpacing: 1.4, fontWeight: 700, fontSize: 9.5,
          }}>
            Navigation
          </Typography>
          <List dense disablePadding>
            {NAV_ITEMS.map(({ label, path, icon }) => {
              const active = location.pathname === path
              return (
                <ListItemButton
                  key={path}
                  onClick={() => navigate(path)}
                  sx={{
                    borderRadius: 2, mb: 0.5, px: 1.5, py: 0.9,
                    position: 'relative', overflow: 'hidden',
                    color: active ? '#a5b4fc' : 'rgba(255,255,255,0.52)',
                    bgcolor: active ? 'rgba(99,102,241,0.18)' : 'transparent',
                    '&::before': active ? {
                      content: '""', position: 'absolute', left: 0, top: '20%', bottom: '20%',
                      width: 3, borderRadius: '0 3px 3px 0', bgcolor: '#6366f1',
                    } : {},
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.9)' },
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ListItemIcon sx={{ color: 'inherit', minWidth: 34 }}>{icon}</ListItemIcon>
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: 13.5 }}
                  />
                </ListItemButton>
              )
            })}
          </List>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)', mx: 2, mb: 1.5 }} />

        {/* User area */}
        <Box sx={{ px: 2, pb: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar sx={{
              width: 34, height: 34, fontSize: 12, fontWeight: 800,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
            }}>
              {initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={700} color="white" noWrap sx={{ fontSize: 13 }}>
                {user?.username}
              </Typography>
              <Typography variant="caption" sx={{ color: ROLE_COLOR[user?.role] || '#94a3b8', fontWeight: 600, fontSize: 10.5 }}>
                {user?.role || 'User'}
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center">
              <NotificationBell />
              <Tooltip title="Logout">
                <IconButton size="small" onClick={logout}
                  sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#f87171' }, transition: 'color 0.15s' }}>
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>
      </Drawer>

      {/* ── Main content ── */}
      <Box component="main" sx={{ flexGrow: 1, p: 3.5, overflow: 'auto', minHeight: '100vh' }}>
        <Outlet />
      </Box>
    </Box>
  )
}
