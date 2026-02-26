'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiMail, FiSearch, FiX, FiInbox, FiChevronRight, FiAlertCircle, FiClock, FiHash, FiRefreshCw } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

const AGENT_ID = '69a03bf9f8abd4bd5d76b65d'

const THEME_VARS = {
  '--background': '40 30% 96%',
  '--foreground': '30 25% 18%',
  '--card': '40 35% 98%',
  '--card-foreground': '30 25% 18%',
  '--primary': '25 55% 40%',
  '--primary-foreground': '40 30% 98%',
  '--secondary': '40 25% 90%',
  '--secondary-foreground': '30 25% 22%',
  '--accent': '15 60% 45%',
  '--accent-foreground': '40 30% 98%',
  '--destructive': '0 65% 50%',
  '--muted': '40 20% 88%',
  '--muted-foreground': '30 15% 45%',
  '--border': '35 25% 82%',
  '--input': '35 20% 75%',
  '--ring': '25 55% 40%',
  '--radius': '0.5rem',
} as React.CSSProperties

interface Email {
  id: string
  sender: string
  subject: string
  date: string
  snippet: string
  body: string
}

const SAMPLE_EMAILS: Email[] = [
  {
    id: 'msg_001',
    sender: 'Alice Johnson <alice.johnson@techcorp.com>',
    subject: 'Q4 Product Roadmap Review - Action Items',
    date: '2025-01-15T10:32:00Z',
    snippet: 'Hi team, please review the attached Q4 roadmap and confirm your deliverables by Friday...',
    body: 'Hi team,\n\nPlease review the attached Q4 roadmap and confirm your deliverables by Friday. Key areas of focus:\n\n- **API v3 migration** - targeting March release\n- **Performance improvements** - reduce p99 latency by 30%\n- **New dashboard features** - customer analytics module\n\nLet me know if you have questions.\n\nBest,\nAlice',
  },
  {
    id: 'msg_002',
    sender: 'GitHub <noreply@github.com>',
    subject: '[frontend-app] PR #482: Fix responsive layout issues',
    date: '2025-01-15T09:15:00Z',
    snippet: 'Marcus Lee requested your review on pull request #482 in org/frontend-app...',
    body: '**Marcus Lee** requested your review on pull request #482.\n\n### Fix responsive layout issues\n\nThis PR fixes several responsive layout bugs reported in issue #478:\n\n- Fixed sidebar collapse on mobile viewports\n- Corrected grid alignment in the dashboard cards\n- Added proper breakpoints for tablet devices\n\n**Files changed:** 12\n**Lines:** +145, -67',
  },
  {
    id: 'msg_003',
    sender: 'David Chen <d.chen@investmentco.com>',
    subject: 'Invoice #INV-2025-0042 - Payment Confirmation',
    date: '2025-01-14T16:45:00Z',
    snippet: 'Your payment of $4,250.00 for Invoice #INV-2025-0042 has been received and processed...',
    body: 'Dear Valued Client,\n\nThis is to confirm that your payment of **$4,250.00** for Invoice #INV-2025-0042 has been received and processed successfully.\n\n**Payment Details:**\n- Invoice Number: INV-2025-0042\n- Amount: $4,250.00\n- Payment Date: January 14, 2025\n- Payment Method: Bank Transfer\n\nThank you for your prompt payment.\n\nBest regards,\nDavid Chen\nAccounts Receivable',
  },
  {
    id: 'msg_004',
    sender: 'Sarah Williams <sarah@designstudio.io>',
    subject: 'Re: Brand guidelines update - Final version attached',
    date: '2025-01-14T14:20:00Z',
    snippet: 'Hey! I have finished the final version of the brand guidelines. The key changes include...',
    body: 'Hey!\n\nI have finished the final version of the brand guidelines. The key changes include:\n\n1. Updated color palette with accessibility-compliant contrast ratios\n2. New typography scale for headings and body text\n3. Revised logo usage guidelines with clear space requirements\n4. Added dark mode variants for all brand elements\n\nPlease review and let me know if you need any revisions before we distribute to the team.\n\nCheers,\nSarah',
  },
  {
    id: 'msg_005',
    sender: 'AWS Notifications <no-reply@sns.amazonaws.com>',
    subject: 'AWS Budget Alert: 80% threshold reached',
    date: '2025-01-14T08:00:00Z',
    snippet: 'Your AWS account has reached 80% of the monthly budget of $5,000. Current spend: $4,012.33...',
    body: 'AWS Budget Alert\n\nYour AWS account (ID: ****7823) has reached **80%** of the monthly budget.\n\n- **Budget:** $5,000.00\n- **Current Spend:** $4,012.33\n- **Forecasted Spend:** $5,840.00\n\nTop services by cost:\n- EC2: $1,845.20\n- RDS: $1,102.50\n- S3: $523.40\n- Lambda: $341.23\n\nPlease review your usage to avoid exceeding the budget.',
  },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-2" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

function formatShortDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function extractSenderName(sender: string): string {
  if (!sender) return 'Unknown'
  const match = sender.match(/^(.+?)\s*</)
  return match ? match[1].trim() : sender
}

function extractSenderEmail(sender: string): string {
  if (!sender) return ''
  const match = sender.match(/<(.+?)>/)
  return match ? match[1] : sender
}

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.split(' ').filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function EmailSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
        <FiInbox className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        No emails fetched yet
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
        Enter a search query or click Fetch Emails to get started. You can search by sender, subject, labels, and more.
      </p>
    </div>
  )
}

function EmailRow({
  email,
  onClick,
}: {
  email: Email
  onClick: () => void
}) {
  const senderName = extractSenderName(email?.sender ?? '')
  const initials = getInitials(senderName)
  const shortDate = formatShortDate(email?.date ?? '')

  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-start gap-3 p-4 rounded-lg border border-border bg-card hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer group"
    >
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-sm font-semibold text-primary">
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="text-sm font-semibold text-foreground truncate">
            {senderName}
          </span>
          <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
            {shortDate}
          </span>
        </div>
        <p className="text-sm font-medium text-foreground truncate mb-0.5">
          {email?.subject ?? 'No subject'}
        </p>
        <p className="text-xs text-muted-foreground truncate leading-relaxed">
          {email?.snippet ?? ''}
        </p>
      </div>
      <FiChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-3 opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  )
}

function AgentStatusSection({ isActive }: { isActive: boolean }) {
  return (
    <div className="border border-border rounded-lg bg-card p-4">
      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Powering this app
      </h4>
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">Email Fetcher Agent</p>
          <p className="text-xs text-muted-foreground">Fetches and structures Gmail data</p>
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  const [query, setQuery] = useState('')
  const [maxResults, setMaxResults] = useState(20)
  const [emails, setEmails] = useState<Email[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [queryUsed, setQueryUsed] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [hasFetched, setHasFetched] = useState(false)
  const [showSample, setShowSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const displayEmails = showSample && !hasFetched ? SAMPLE_EMAILS : emails
  const displayCount = showSample && !hasFetched ? SAMPLE_EMAILS.length : totalCount
  const displayQuery = showSample && !hasFetched ? 'in:inbox' : queryUsed

  const fetchEmails = useCallback(async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const message = `Fetch my emails${query ? ` matching: ${query}` : ''}. Return up to ${maxResults} emails.`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const data = result?.response?.result
        const fetchedEmails = Array.isArray(data?.emails) ? data.emails : []
        setEmails(fetchedEmails)
        setTotalCount(typeof data?.total_count === 'number' ? data.total_count : fetchedEmails.length)
        setQueryUsed(typeof data?.query_used === 'string' ? data.query_used : query)
        setShowSample(false)
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Failed to fetch emails')
        setEmails([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      setEmails([])
    } finally {
      setLoading(false)
      setHasFetched(true)
      setActiveAgentId(null)
    }
  }, [query, maxResults])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) {
      fetchEmails()
    }
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <FiMail className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground leading-tight">Gmail Inbox Viewer</h1>
                <p className="text-xs text-muted-foreground">Search and read your emails</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSample}
                onCheckedChange={setShowSample}
              />
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          {/* Search and Filter Bar */}
          <div className="bg-card border border-border rounded-lg p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search emails -- e.g., from:name@email.com, subject:invoice"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="pl-9 pr-9 bg-background border-border"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Clear search"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="max-results" className="text-xs text-muted-foreground whitespace-nowrap">
                    Max
                  </Label>
                  <Input
                    id="max-results"
                    type="number"
                    min={1}
                    max={100}
                    value={maxResults}
                    onChange={(e) => setMaxResults(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-20 bg-background border-border text-center"
                  />
                </div>
                <Button
                  onClick={fetchEmails}
                  disabled={loading}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <svg className="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Fetching...
                    </>
                  ) : (
                    <>
                      <FiMail className="w-4 h-4 mr-2" />
                      Fetch Emails
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="flex items-start gap-3 p-4 rounded-lg border border-destructive/50 bg-destructive/5">
              <FiAlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-destructive">Failed to fetch emails</p>
                <p className="text-xs text-destructive/80 mt-1 break-words">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchEmails}
                className="shrink-0 border-destructive/30 text-destructive hover:bg-destructive/10"
              >
                <FiRefreshCw className="w-3 h-3 mr-1" />
                Retry
              </Button>
            </div>
          )}

          {/* Results Header */}
          {displayEmails.length > 0 && !loading && (
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-medium">
                {displayCount} {displayCount === 1 ? 'email' : 'emails'}
              </Badge>
              {displayQuery && (
                <span className="text-xs text-muted-foreground">
                  Query: {displayQuery}
                </span>
              )}
              {showSample && !hasFetched && (
                <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                  Sample
                </Badge>
              )}
            </div>
          )}

          {/* Loading State */}
          {loading && <EmailSkeleton />}

          {/* Email List */}
          {!loading && displayEmails.length > 0 && (
            <div className="space-y-2">
              {displayEmails.map((email, index) => (
                <EmailRow
                  key={email?.id ?? `email-${index}`}
                  email={email}
                  onClick={() => setSelectedEmail(email)}
                />
              ))}
            </div>
          )}

          {/* Empty State - after fetching with no results */}
          {!loading && !error && displayEmails.length === 0 && hasFetched && (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                <FiSearch className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No emails found
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                Try adjusting your search query or increasing the max results count.
              </p>
            </div>
          )}

          {/* Empty State - initial state */}
          {!loading && !error && !hasFetched && displayEmails.length === 0 && <EmptyState />}

          {/* Agent Status */}
          <AgentStatusSection isActive={activeAgentId === AGENT_ID} />
        </main>

        {/* Email Detail Sheet */}
        <Sheet
          open={selectedEmail !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedEmail(null)
          }}
        >
          <SheetContent side="right" className="w-full sm:max-w-lg bg-card border-border overflow-y-auto">
            <SheetHeader className="pb-4">
              <SheetTitle className="text-foreground text-base font-semibold leading-snug pr-8">
                {selectedEmail?.subject ?? 'No subject'}
              </SheetTitle>
              <SheetDescription className="sr-only">
                Email detail view
              </SheetDescription>
            </SheetHeader>

            {selectedEmail && (
              <div className="space-y-5">
                {/* Sender info */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-sm font-semibold text-primary">
                    {getInitials(extractSenderName(selectedEmail?.sender ?? ''))}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {extractSenderName(selectedEmail?.sender ?? '')}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {extractSenderEmail(selectedEmail?.sender ?? '')}
                    </p>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FiClock className="w-3.5 h-3.5" />
                    <span>{formatDate(selectedEmail?.date ?? '')}</span>
                  </div>
                  {selectedEmail?.id && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <FiHash className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[140px]">{selectedEmail.id}</span>
                    </div>
                  )}
                </div>

                <Separator className="bg-border" />

                {/* Snippet */}
                {selectedEmail?.snippet && (
                  <div className="bg-secondary/50 rounded-lg p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Preview</p>
                    <p className="text-sm text-secondary-foreground leading-relaxed">
                      {selectedEmail.snippet}
                    </p>
                  </div>
                )}

                {/* Body */}
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Full Message</p>
                  <div className="bg-background rounded-lg p-4 border border-border">
                    {selectedEmail?.body ? (
                      renderMarkdown(selectedEmail.body)
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No message body available</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </ErrorBoundary>
  )
}
