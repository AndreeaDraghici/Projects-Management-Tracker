import React, { useEffect } from 'react'
import { Box, Typography, Stack, Button, Chip, Divider } from '@mui/material'
import PrintIcon from '@mui/icons-material/Print'

const SECTIONS = [
  {
    title: 'Quick Start',
    color: '#6366f1',
    items: [
      'Open the app at http://localhost:5173 and sign in. Default: admin / admin1234.',
      'New users can register via the Register link on the login page.',
      'Use the sidebar on the left to navigate between pages.',
      'To log out, click the arrow icon at the bottom of the sidebar.',
    ],
  },
  {
    title: 'Dashboard',
    color: '#3b82f6',
    items: [
      'The four coloured cards show work item counts per status (New, In Progress, Done, Blocked) with a percentage of the total.',
      'Status Distribution (donut chart) — proportion of items per status.',
      'Items by Type (bar chart) — breakdown by User Story, Task, Bug, Test Case.',
      'By Priority — progress bars for Critical, High, Medium, Low.',
      'Click Export Excel (top right) to download a .xlsx file with 4 sheets of statistics.',
    ],
  },
  {
    title: 'Kanban Board',
    color: '#f59e0b',
    items: [
      'Items are grouped into four columns: New, In Progress, Done, Blocked.',
      'Drag a card from one column to another to update its status instantly.',
      'Click any card to open the edit dialog and update all fields.',
      'Click New Item (top right) to create a new work item directly on the board.',
      'Cards show a red due date when the deadline has passed.',
    ],
  },
  {
    title: 'Backlog',
    color: '#10b981',
    items: [
      'Work is organised in three levels: Project → Feature → Work Item.',
      'Click New Project to create a project. Use the pencil icon to edit it.',
      'Expand a project and click Add Feature to create a feature (epic).',
      'Expand a feature and click Add Work Item to create a linked item.',
      'Click the pencil icon on any item to edit it or add comments.',
    ],
  },
  {
    title: 'Work Items',
    color: '#ef4444',
    items: [
      'A sortable data grid showing all work items across every project.',
      'Click New Task (top right) to create an item — Title is required.',
      'Click the pencil icon on a row (or double-click) to open the edit dialog.',
      'From the edit dialog you can update all fields and add comments.',
      'Click column headers to sort. Use the column menu (⋮) to show/hide columns.',
    ],
  },
  {
    title: 'Notifications',
    color: '#8b5cf6',
    items: [
      'The bell icon at the bottom of the sidebar shows unread notification count.',
      'Click it to open the panel — notifications are marked as read automatically.',
      'You are notified when: a work item is assigned to you, someone comments on your item, status or due date changes.',
      'Click Clear all to dismiss all notifications.',
    ],
  },
]

const TYPES = [
  ['User Story', '#6366f1', 'A feature from the end-user perspective ("As a … I want …").'],
  ['Task',       '#16a34a', 'A concrete piece of technical or non-technical work.'],
  ['Bug',        '#dc2626', 'A defect or unintended behaviour in the product.'],
  ['Test Case',  '#9333ea', 'A set of conditions to verify a feature works correctly.'],
]

const STATUS = [
  ['New',         '#3b82f6', 'Created but work has not started.'],
  ['In Progress', '#f59e0b', 'Someone is actively working on this.'],
  ['Done',        '#10b981', 'Work is complete and verified.'],
  ['Blocked',     '#ef4444', 'Progress is blocked by an external issue.'],
]

const PRIORITIES = [
  ['Critical', '#ef4444', 'Must be fixed immediately — blocks major functionality.'],
  ['High',     '#f59e0b', 'Important, address in the current sprint if possible.'],
  ['Medium',   '#3b82f6', 'Standard priority, planned and scheduled normally.'],
  ['Low',      '#94a3b8', 'Nice to have, address after higher-priority items.'],
]

export default function GuidePage() {
  useEffect(() => {
    const style = document.createElement('style')
    style.id = 'guide-print-style'
    style.textContent = `
      @media print {
        .MuiDrawer-root, .MuiDrawer-docked { display: none !important; }
        #root > .MuiBox-root { display: block !important; }
        .guide-print-hide { display: none !important; }
        @page { margin: 18mm; }
      }
    `
    document.head.appendChild(style)
    return () => document.getElementById('guide-print-style')?.remove()
  }, [])

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between"
        flexWrap="wrap" gap={1.5} mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={800}>User Guide</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.3}>
            Task Management &amp; Tracking System
          </Typography>
        </Box>
        <Button className="guide-print-hide" variant="outlined" startIcon={<PrintIcon />}
          onClick={() => window.print()}
          sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none', mt: 0.5 }}>
          Save as PDF
        </Button>
      </Stack>

      {/* Feature sections */}
      {SECTIONS.map(({ title, color, items }) => (
        <Box key={title} mb={3}>
          <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
            <Box sx={{ width: 4, height: 20, borderRadius: 1, bgcolor: color }} />
            <Typography variant="h6" fontWeight={800}>{title}</Typography>
          </Stack>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {items.map((text, i) => (
              <Box component="li" key={i} sx={{ mb: 0.75 }}>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                  {text}
                </Typography>
              </Box>
            ))}
          </Box>
          <Divider sx={{ mt: 2.5 }} />
        </Box>
      ))}

      {/* Reference tables */}
      <Typography variant="h6" fontWeight={800} mb={2}>Reference</Typography>

      {[
        { label: 'Work Item Types', rows: TYPES },
        { label: 'Status',        rows: STATUS },
        { label: 'Priorities',      rows: PRIORITIES },
      ].map(({ label, rows }) => (
        <Box key={label} mb={2.5}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" mb={1}>
            {label}
          </Typography>
          <Stack spacing={0.75}>
            {rows.map(([name, color, desc]) => (
              <Stack key={name} direction="row" alignItems="flex-start"
                flexWrap="wrap" spacing={1.5}>
                <Chip label={name} size="small"
                  sx={{ bgcolor: `${color}15`, color, fontWeight: 700 }} />
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, pt: 0.15 }}>
                  {desc}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      ))}
    </Box>
  )
}
