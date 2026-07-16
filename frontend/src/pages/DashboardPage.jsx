import React, { useEffect, useState } from 'react'
import {
  Box, Grid, Paper, Typography, CircularProgress, Alert,
  LinearProgress, Stack, Divider, Chip, Button
} from '@mui/material'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import FiberNewIcon from '@mui/icons-material/FiberNew'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import LayersIcon from '@mui/icons-material/Layers'
import ListAltIcon from '@mui/icons-material/ListAlt'
import DownloadIcon from '@mui/icons-material/Download'
import * as XLSX from 'xlsx'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import api from '../services/api'

const STATUS_CONFIG = [
  { key: 'new',         label: 'New',         color: '#42a5f5', bg: 'linear-gradient(135deg,#1565c0,#42a5f5)', Icon: FiberNewIcon },
  { key: 'in_progress', label: 'In Progress',  color: '#ffa726', bg: 'linear-gradient(135deg,#e65100,#ffa726)', Icon: HourglassEmptyIcon },
  { key: 'done',        label: 'Done',         color: '#66bb6a', bg: 'linear-gradient(135deg,#2e7d32,#66bb6a)', Icon: CheckCircleOutlineIcon },
  { key: 'blocked',     label: 'Blocked',      color: '#ef5350', bg: 'linear-gradient(135deg,#b71c1c,#ef5350)', Icon: ErrorOutlineIcon },
]

const TYPE_COLORS = {
  'User Story': '#6366f1',
  'Task': '#22c55e',
  'Bug': '#ef4444',
  'Test Case': '#a855f7',
}

function SummaryBadge({ icon: Icon, label, value, color }) {
  return (
    <Box sx={{ textAlign: 'center', flex: 1 }}>
      <Box sx={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 52, height: 52, borderRadius: '50%', bgcolor: `${color}22`, mb: 1,
      }}>
        <Icon sx={{ color, fontSize: 28 }} />
      </Box>
      <Typography variant="h4" fontWeight={800} sx={{ color, lineHeight: 1 }}>{value}</Typography>
      <Typography variant="body2" color="text.secondary" mt={0.5}>{label}</Typography>
    </Box>
  )
}

function KpiCard({ label, value, total, color, bg, Icon }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <Paper elevation={0} sx={{
      p: 2.5, borderRadius: 3, background: bg, color: 'white', position: 'relative', overflow: 'hidden',
    }}>
      {/* background watermark icon */}
      <Icon sx={{ position: 'absolute', right: -8, bottom: -8, fontSize: 90, opacity: 0.12 }} />
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography variant="caption" sx={{ opacity: 0.85, textTransform: 'uppercase', letterSpacing: 1 }}>
            {label}
          </Typography>
          <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.1, mt: 0.5 }}>
            {value}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, mt: 0.5 }}>
            {pct}% of total
          </Typography>
        </Box>
        <Box sx={{
          bgcolor: 'rgba(255,255,255,0.2)', borderRadius: '50%',
          width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon sx={{ fontSize: 24 }} />
        </Box>
      </Stack>
      <Box sx={{ mt: 2 }}>
        <LinearProgress
          variant="determinate" value={pct}
          sx={{
            height: 6, borderRadius: 3,
            bgcolor: 'rgba(255,255,255,0.25)',
            '& .MuiLinearProgress-bar': { bgcolor: 'rgba(255,255,255,0.85)', borderRadius: 3 },
          }}
        />
      </Box>
    </Paper>
  )
}

const CustomBarTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <Paper sx={{ p: 1.5, borderRadius: 2 }} elevation={4}>
      <Typography variant="body2" fontWeight={600}>{payload[0].payload.name}</Typography>
      <Typography variant="body2" color="text.secondary">{payload[0].value} items</Typography>
    </Paper>
  )
}

function exportDashboardToExcel(stats, completionRate) {
  const { kpi, counts, pie_data, by_type, by_priority } = stats
  const wb = XLSX.utils.book_new()

  // Sheet 1 – Summary
  const summaryData = [
    ['Dashboard Export', new Date().toLocaleString()],
    [],
    ['OVERVIEW', ''],
    ['Projects', counts.projects],
    ['Features', counts.features],
    ['Total Work Items', kpi.total],
    ['Completion Rate', `${completionRate}%`],
    [],
    ['STATUS BREAKDOWN', 'Count', '% of Total'],
    ['New',         kpi.new,         kpi.total > 0 ? `${Math.round((kpi.new / kpi.total) * 100)}%` : '0%'],
    ['In Progress', kpi.in_progress, kpi.total > 0 ? `${Math.round((kpi.in_progress / kpi.total) * 100)}%` : '0%'],
    ['Done',        kpi.done,        kpi.total > 0 ? `${Math.round((kpi.done / kpi.total) * 100)}%` : '0%'],
    ['Blocked',     kpi.blocked,     kpi.total > 0 ? `${Math.round((kpi.blocked / kpi.total) * 100)}%` : '0%'],
  ]
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData)
  wsSummary['!cols'] = [{ wch: 22 }, { wch: 16 }, { wch: 14 }]
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary')

  // Sheet 2 – Status Distribution
  const statusRows = [['Status', 'Count', '% of Total'],
    ...pie_data.map((d) => [
      d.name,
      d.value,
      kpi.total > 0 ? `${Math.round((d.value / kpi.total) * 100)}%` : '0%',
    ])
  ]
  const wsStatus = XLSX.utils.aoa_to_sheet(statusRows)
  wsStatus['!cols'] = [{ wch: 18 }, { wch: 10 }, { wch: 14 }]
  XLSX.utils.book_append_sheet(wb, wsStatus, 'Status Distribution')

  // Sheet 3 – Items by Type
  const typeRows = [['Type', 'Count', '% of Total'],
    ...by_type.map((t) => [
      t.name,
      t.count,
      kpi.total > 0 ? `${Math.round((t.count / kpi.total) * 100)}%` : '0%',
    ])
  ]
  const wsType = XLSX.utils.aoa_to_sheet(typeRows)
  wsType['!cols'] = [{ wch: 18 }, { wch: 10 }, { wch: 14 }]
  XLSX.utils.book_append_sheet(wb, wsType, 'Items by Type')

  // Sheet 4 – Items by Priority
  const priorityRows = [['Priority', 'Count', '% of Total'],
    ...by_priority.map((p) => [
      p.name,
      p.count,
      kpi.total > 0 ? `${Math.round((p.count / kpi.total) * 100)}%` : '0%',
    ])
  ]
  const wsPriority = XLSX.utils.aoa_to_sheet(priorityRows)
  wsPriority['!cols'] = [{ wch: 18 }, { wch: 10 }, { wch: 14 }]
  XLSX.utils.book_append_sheet(wb, wsPriority, 'Items by Priority')

  const fileName = `dashboard_${new Date().toISOString().slice(0, 10)}.xlsx`
  XLSX.writeFile(wb, fileName)
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard-stats/')
      .then((res) => setStats(res.data))
      .catch(() => setError('Failed to load dashboard statistics.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 12 }}>
      <CircularProgress size={48} />
    </Box>
  )
  if (error) return <Alert severity="error">{error}</Alert>

  const { kpi, counts, pie_data, by_type, by_priority } = stats
  const completionRate = kpi.total > 0 ? Math.round((kpi.done / kpi.total) * 100) : 0

  const barTypeData = by_type.map((t) => ({ ...t, fill: TYPE_COLORS[t.name] || '#90a4ae' }))

  return (
    <Box>
      {/* -- Page title -- */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Dashboard</Typography>
          <Typography variant="body2" color="text.secondary">Overview of all work across projects</Typography>
        </Box>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip
            label={`${completionRate}% complete`}
            color={completionRate >= 75 ? 'success' : completionRate >= 40 ? 'warning' : 'default'}
            sx={{ fontWeight: 700, fontSize: 14, height: 32, px: 1 }}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={() => exportDashboardToExcel(stats, completionRate)}
            sx={{ borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
          >
            Export Excel
          </Button>
        </Stack>
      </Stack>

      {/* -- Summary banner -- */}
      <Paper elevation={0} variant="outlined" sx={{ borderRadius: 3, p: 3, mb: 3 }}>
        <Stack direction="row" divider={<Divider orientation="vertical" flexItem />} spacing={3}>
          <SummaryBadge icon={FolderOpenIcon} label="Projects" value={counts.projects} color="#1565c0" />
          <SummaryBadge icon={LayersIcon}     label="Features" value={counts.features} color="#6a1b9a" />
          <SummaryBadge icon={ListAltIcon}    label="Total Items" value={kpi.total}   color="#2e7d32" />
        </Stack>
      </Paper>

      {/* -- KPI cards -- */}
      <Grid container spacing={2} mb={3}>
        {STATUS_CONFIG.map(({ key, label, color, bg, Icon }) => (
          <Grid item xs={12} sm={6} md={3} key={key}>
            <KpiCard label={label} value={kpi[key]} total={kpi.total} color={color} bg={bg} Icon={Icon} />
          </Grid>
        ))}
      </Grid>

      {/* -- Charts row -- */}
      <Grid container spacing={2}>
        {/* Donut chart */}
        <Grid item xs={12} md={5}>
          <Paper elevation={0} variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Status Distribution</Typography>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pie_data.filter((d) => d.value > 0)}
                  cx="50%" cy="50%"
                  innerRadius={65} outerRadius={100}
                  paddingAngle={3} dataKey="value"
                >
                  {pie_data.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <Typography variant="body2" color="text.secondary" align="center" mt={1}>
              {kpi.done} of {kpi.total} tasks done
            </Typography>
          </Paper>
        </Grid>

        {/* Bar chart by type */}
        <Grid item xs={12} md={4}>
          <Paper elevation={0} variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Items by Type</Typography>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barTypeData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={22}>
                  {barTypeData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Priority breakdown */}
        <Grid item xs={12} md={3}>
          <Paper elevation={0} variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} mb={2}>By Priority</Typography>
            <Stack spacing={2} mt={1}>
              {[
                { label: 'Critical', color: '#ef5350' },
                { label: 'High',     color: '#ffa726' },
                { label: 'Medium',   color: '#42a5f5' },
                { label: 'Low',      color: '#bdbdbd' },
              ].map(({ label, color }) => {
                const item = by_priority.find((p) => p.name === label)
                const cnt = item?.count || 0
                const pct = kpi.total > 0 ? Math.round((cnt / kpi.total) * 100) : 0
                return (
                  <Box key={label}>
                    <Stack direction="row" justifyContent="space-between" mb={0.5}>
                      <Typography variant="body2" fontWeight={600}>{label}</Typography>
                      <Typography variant="body2" color="text.secondary">{cnt}</Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate" value={pct}
                      sx={{
                        height: 8, borderRadius: 4, bgcolor: '#f5f5f5',
                        '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 },
                      }}
                    />
                  </Box>
                )
              })}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
