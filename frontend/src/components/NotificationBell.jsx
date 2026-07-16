import React, { useState, useEffect, useCallback } from 'react'
import {
  IconButton, Badge, Popover, List, ListItemButton, ListItemText,
  Typography, Box, Button, Divider, Chip
} from '@mui/material'
import NotificationsIcon from '@mui/icons-material/Notifications'
import api from '../services/api'

const TYPE_ICONS = {
  status_change: '🔄',
  due_date_change: '📅',
  comment: '💬',
  assignee_change: '👤',
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [anchorEl, setAnchorEl] = useState(null)

  const fetchNotifications = useCallback(() => {
    api.get('/notifications/').then(({ data }) => setNotifications(data)).catch(() => {})
  }, [])

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 10000)
    return () => clearInterval(interval)
  }, [fetchNotifications])

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const handleOpen = (e) => {
    setAnchorEl(e.currentTarget)
    if (unreadCount > 0) {
      api.post('/notifications/mark_all_read/').then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      }).catch(() => {})
    }
  }

  const handleClearAll = () => {
    api.post('/notifications/mark_all_read/').catch(() => {})
    setNotifications([])
  }

  return (
    <>
      <IconButton color="inherit" onClick={handleOpen} sx={{ mr: 0.5 }}>
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 380, maxHeight: 500 } }}
      >
        {/* Header */}
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" fontWeight={700}>
            Notifications
            {unreadCount > 0 && (
              <Chip label={unreadCount} color="error" size="small" sx={{ ml: 1, height: 20, fontSize: 11 }} />
            )}
          </Typography>
          {notifications.length > 0 && (
            <Button size="small" onClick={handleClearAll} sx={{ textTransform: 'none' }}>
              Clear all
            </Button>
          )}
        </Box>
        <Divider />

        {/* List */}
        {notifications.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <NotificationsIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              No notifications yet
            </Typography>
          </Box>
        ) : (
          <List disablePadding sx={{ overflow: 'auto', maxHeight: 400 }}>
            {notifications.map((n, idx) => (
              <React.Fragment key={n.id}>
                <ListItemButton
                  alignItems="flex-start"
                  sx={{
                    bgcolor: n.is_read ? 'transparent' : 'primary.50',
                    borderLeft: n.is_read ? 'none' : '3px solid',
                    borderColor: 'primary.main',
                    py: 1.5,
                  }}
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <span style={{ fontSize: 16, lineHeight: 1.4 }}>
                          {TYPE_ICONS[n.notification_type] || '🔔'}
                        </span>
                        <Typography variant="body2" sx={{ flex: 1 }}>
                          {n.message}
                        </Typography>
                      </Box>
                    }
                    secondary={new Date(n.created_at).toLocaleString('en-US', {
                      month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                    secondaryTypographyProps={{ sx: { mt: 0.5, fontSize: 11, pl: 3 } }}
                  />
                </ListItemButton>
                {idx < notifications.length - 1 && <Divider component="li" />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Popover>
    </>
  )
}
