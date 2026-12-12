import { useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  Copy,
  FileText,
  Link2,
  LockKeyhole,
  MessageCircleQuestion,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import {
  analyzeRequest,
  SAMPLE_REQUEST,
  syncDeliverablesInDraft,
  type ClientQuestion,
  type RequestAnalysis,
  type ReviewFinding,
  type ReviewStatus,
} from './domain/analysis'

type FindingFilter = 'all' | ReviewStatus

const STATUS_LABEL: Record<ReviewStatus, string> = {
  confirmed: 'Confirmed',
  unclear: 'Unclear',
  missing: 'Missing',
}

function App() {
  const [request, setRequest] = useState('')
  const [analysis, setAnalysis] = useState<RequestAnalysis | null>(null)
  const [draft, setDraft] = useState('')
  const [checklist, setChecklist] = useState<RequestAnalysis['checklist']>([])
  const [questions, setQuestions] = useState<ClientQuestion[]>([])
  const [filter, setFilter] = useState<FindingFilter>('all')
  const [feedback, setFeedback] = useState('')
  const requestRef = useRef<HTMLTextAreaElement>(null)

  const findings = analysis?.findings ?? []
  const visibleFindings = useMemo(
    () => filter === 'all' ? findings : findings.filter((finding) => finding.status === filter),
    [filter, findings],
  )
  const isStale = Boolean(analysis && analysis.source !== request)
  const counts = useMemo(() => ({
    confirmed: findings.filter((finding) => finding.status === 'confirmed').length,
    unclear: findings.filter((finding) => finding.status === 'unclear').length,
    missing: findings.filter((finding) => finding.status === 'missing').length,
  }), [findings])

  function startReview(source = request) {
    if (!source.trim()) {
      setFeedback('Paste a project request before starting the review.')
      return
    }
    const next = analyzeRequest(source)
    setRequest(source)
    setAnalysis(next)
    setDraft(next.draft)
    setChecklist(next.checklist)
    setQuestions(next.questions)
    setFilter('all')
    setFeedback('Review ready. Check every finding with the client before treating it as agreed scope.')
  }

  function loadSample() {
    setRequest(SAMPLE_REQUEST)
    setAnalysis(null)
    setDraft('')
    setChecklist([])
    setQuestions([])
    setFeedback('Example request loaded. Review it to see how evidence and open decisions are shown.')
  }

  function clearRequest() {
    setRequest('')
    setAnalysis(null)
    setDraft('')
    setChecklist([])
    setQuestions([])
    setFilter('all')
    setFeedback('Request and draft cleared from this tab.')
    requestRef.current?.focus()
  }

  function focusEvidence(finding: ReviewFinding) {
    if (finding.evidenceStart === undefined || finding.evidenceEnd === undefined) return
    const field = requestRef.current
    if (!field) return
    field.focus()
    field.setSelectionRange(finding.evidenceStart, finding.evidenceEnd)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    field.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
  }

  async function copyText(text: string, itemName: string) {
    if (!text.trim()) {
      setFeedback(`There is no ${itemName} to copy yet.`)
      return
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const temporary = document.createElement('textarea')
        temporary.value = text
        temporary.setAttribute('readonly', '')
        temporary.style.position = 'fixed'
        temporary.style.opacity = '0'
        document.body.append(temporary)
        temporary.select()
        const copied = document.execCommand('copy')
        temporary.remove()
        if (!copied) throw new Error('Clipboard is unavailable')
      }
      setFeedback(`${itemName} copied. It was not saved by BriefReady.`)
    } catch {
      setFeedback(`Could not copy the ${itemName.toLowerCase()}. Check browser clipboard permission and try again.`)
    }
  }

  function updateChecklist(index: number, patch: Partial<RequestAnalysis['checklist'][number]>) {
    const next = checklist.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)
    setChecklist(next)
    setDraft((current) => syncDeliverablesInDraft(current, next))
  }

  function updateQuestion(index: number, patch: Partial<ClientQuestion>) {
    setQuestions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item))
  }

  function addChecklistItem() {
    const next = [...checklist, {
      id: `custom-deliverable-${Date.now()}`,
      text: '',
      checked: false,
    }]
    setChecklist(next)
    setDraft((current) => syncDeliverablesInDraft(current, next))
  }

  function removeChecklistItem(index: number) {
    const next = checklist.filter((_, itemIndex) => itemIndex !== index)
    setChecklist(next)
    setDraft((current) => syncDeliverablesInDraft(current, next))
  }

  function addQuestion() {
    setQuestions((current) => [...current, {
      id: `custom-question-${Date.now()}`,
      text: '',
      priority: 3,
      topic: 'Your question',
    }])
  }

  const questionText = questions
    .map((question, index) => `${index + 1}. ${question.text.trim()}`)
    .filter((line) => !/^\d+\.\s*$/.test(line))
    .join('\n')

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="./" aria-label="BriefReady home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span className="brand-name">Brief<span>Ready</span></span>
        </a>
        <div className="topbar-status" aria-label="Privacy status">
          <LockKeyhole size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>Private workspace</span>
          <span className="status-separator" aria-hidden="true">/</span>
          <span className="topbar-note">No account · no saved projects</span>
        </div>
      </header>

      <main className="main-content">
        <section className="page-intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">Project intake / review desk</p>
            <h1 id="page-title">Make the open decisions visible.</h1>
            <p className="intro-copy">Turn one client request into a brief you can verify before the build begins.</p>
          </div>
          <div className="privacy-stamp">
            <ShieldCheck size={18} strokeWidth={1.7} aria-hidden="true" />
            <span>Text stays in this tab</span>
          </div>
        </section>

        <section className="workbench" aria-label="Request review workspace">
          <div className="request-panel">
            <div className="panel-heading">
              <div className="section-index" aria-hidden="true">01</div>
              <div>
                <h2>Client request</h2>
                <p>Paste the message as it arrived.</p>
              </div>
            </div>
            <label className="field-label" htmlFor="request-text">Request text</label>
            <textarea
              ref={requestRef}
              id="request-text"
              className="request-input"
              value={request}
              onChange={(event) => setRequest(event.target.value)}
              placeholder="Paste a project request from chat or email…"
              spellCheck="true"
              aria-describedby="request-help request-count"
            />
            <div className="input-meta">
              <span id="request-help">One request at a time. Nothing is sent or saved.</span>
              <span id="request-count" className="character-count">{request.length.toLocaleString()} characters</span>
            </div>
            <div className="request-actions">
              <button className="button button-primary" type="button" onClick={() => startReview()} disabled={!request.trim()}>
                <span>{analysis && isStale ? 'Review updated request' : 'Review request'}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button className="text-button" type="button" onClick={loadSample}>
                Load example
              </button>
              {request && (
                <button className="icon-button clear-button" type="button" onClick={clearRequest} aria-label="Clear request and review">
                  <X size={16} aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            {analysis && isStale && (
              <p className="stale-note" role="status">
                Request changed. The findings and draft still use the reviewed version; review again to replace them.
              </p>
            )}
            <details className="privacy-details">
              <summary><LockKeyhole size={14} aria-hidden="true" /> How privacy works</summary>
              <p>Analysis runs in this browser tab using local rules. BriefReady does not send the request to a server or store it in browser storage. Clearing the tab or reloading removes this working draft.</p>
            </details>
          </div>

          <div className="review-panel">
            <div className="panel-heading review-heading">
              <div className="section-index" aria-hidden="true">02</div>
              <div className="review-title-wrap">
                <h2>Evidence review</h2>
                {analysis ? (
                  <p>{counts.confirmed} confirmed, {counts.unclear} unclear, {counts.missing} missing</p>
                ) : (
                  <p>Separate confirmed details from open decisions.</p>
                )}
              </div>
              {analysis && (
                <button className="icon-button refresh-button" type="button" onClick={() => startReview()} disabled={!request.trim()} aria-label="Run review on current request">
                  <RotateCcw size={15} aria-hidden="true" />
                </button>
              )}
            </div>

            {!analysis ? (
              <div className="empty-review">
                <div className="empty-rule" aria-hidden="true"><span /><span /><span /></div>
                <h3>Nothing reviewed yet</h3>
                <p>Your request stays here until you choose <strong>Review request</strong>. Broad wording will be flagged, not guessed at.</p>
                <div className="empty-legend" aria-label="Review labels">
                  <span className="status-text confirmed">Confirmed</span>
                  <span className="status-text unclear">Unclear</span>
                  <span className="status-text missing">Missing</span>
                </div>
              </div>
            ) : (
              <>
                <div className="finding-summary" aria-label="Filter findings by status">
                  {(['all', 'confirmed', 'unclear', 'missing'] as FindingFilter[]).map((value) => {
                    const count = value === 'all' ? findings.length : counts[value]
                    const label = value === 'all' ? 'All details' : STATUS_LABEL[value]
                    return (
                      <button
                        className={`filter-button ${filter === value ? 'is-active' : ''} ${value !== 'all' ? `filter-${value}` : ''}`}
                        type="button"
                        aria-pressed={filter === value}
                        key={value}
                        onClick={() => setFilter(value)}
                      >
                        {label}<span className="filter-count">{count}</span>
                      </button>
                    )
                  })}
                </div>
                {analysis.vagueFlags.length > 0 && (
                  <div className="language-flags">
                    <span className="flag-label">Vague wording</span>
                    <span className="flag-phrases">
                      {analysis.vagueFlags.map((flag) => (
                        <span className="flag-phrase" key={`${flag.start}-${flag.end}`}>
                          “{flag.phrase}”
                        </span>
                      ))}
                    </span>
                    <span className="flag-hint">needs a shared definition</span>
                  </div>
                )}
                {isStale && (
                  <div className="review-stale" role="status">Showing the previous review. Update it from the request panel to refresh evidence.</div>
                )}
                <ol className="finding-list">
                  {visibleFindings.map((finding, index) => (
                    <FindingRow finding={finding} index={index} onLocate={focusEvidence} key={finding.id} />
                  ))}
                </ol>
                {visibleFindings.length === 0 && <p className="no-findings">No findings in this group.</p>}
              </>
            )}
          </div>
        </section>

        {analysis && (
          <section className="preparation" aria-labelledby="preparation-title">
            <div className="preparation-heading">
              <div className="section-index" aria-hidden="true">03</div>
              <div>
                <h2 id="preparation-title">Prepare the client brief</h2>
                <p>Edit the draft and questions before copying. This is a proposal, not client approval.</p>
              </div>
              {isStale && <span className="version-tag">Based on previous request</span>}
            </div>

            <div className="output-layout">
              <div className="brief-column">
                <div className="output-title-row">
                  <div className="output-title">
                    <FileText size={17} strokeWidth={1.8} aria-hidden="true" />
                    <h3>Brief draft</h3>
                  </div>
                  <button className="button button-secondary" type="button" onClick={() => copyText(draft, 'Brief draft')}>
                    <Copy size={15} aria-hidden="true" /> Copy brief
                  </button>
                </div>
                <label className="visually-hidden" htmlFor="brief-draft">Editable project brief</label>
                <textarea
                  id="brief-draft"
                  className="draft-editor"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={16}
                  spellCheck="true"
                />

                <div className="checklist-block">
                  <div className="subsection-heading">
                    <h3>Deliverables checklist</h3>
                    <button className="small-action" type="button" onClick={addChecklistItem}>
                      <Plus size={14} aria-hidden="true" /> Add item
                    </button>
                  </div>
                  <ul className="checklist">
                    {checklist.map((item, index) => (
                      <li className={`checklist-row ${item.checked ? 'is-checked' : ''}`} key={item.id}>
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={(event) => updateChecklist(index, { checked: event.target.checked })}
                          aria-label={`Mark ${item.text || 'deliverable'} ${item.checked ? 'incomplete' : 'complete'}`}
                        />
                        <label className="visually-hidden" htmlFor={`deliverable-${item.id}`}>Deliverable {index + 1}</label>
                        <input
                          id={`deliverable-${item.id}`}
                          className="checklist-input"
                          value={item.text}
                          onChange={(event) => updateChecklist(index, { text: event.target.value })}
                          aria-label={`Edit deliverable ${index + 1}`}
                          placeholder="Name a deliverable"
                        />
                        <button className="remove-item" type="button" onClick={() => removeChecklistItem(index)} aria-label={`Remove deliverable ${index + 1}`}>
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {checklist.length === 0 && <p className="list-empty">No deliverables listed. Add only what the client has confirmed.</p>}
                </div>
              </div>

              <div className="questions-column">
                <div className="output-title-row questions-title-row">
                  <div className="output-title">
                    <MessageCircleQuestion size={17} strokeWidth={1.8} aria-hidden="true" />
                    <h3>Questions for the client</h3>
                  </div>
                  <button className="button button-secondary" type="button" onClick={() => copyText(questionText, 'Question list')}>
                    <Copy size={15} aria-hidden="true" /> Copy questions
                  </button>
                </div>
                <p className="questions-intro">Prioritized open decisions. Edit or remove any question before sending.</p>
                <ol className="question-list">
                  {questions.map((question, index) => (
                    <li className="question-row" key={question.id}>
                      <span className="question-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                      <div className="question-edit">
                        <label className="visually-hidden" htmlFor={`question-${question.id}`}>Edit client question {index + 1}</label>
                        <textarea
                          id={`question-${question.id}`}
                          value={question.text}
                          onChange={(event) => updateQuestion(index, { text: event.target.value })}
                          rows={3}
                          aria-label={`Edit client question ${index + 1}`}
                          placeholder="Write a question for the client"
                        />
                        <span className={`priority-label priority-${question.priority}`}>Priority {question.priority}</span>
                      </div>
                      <button className="remove-item" type="button" onClick={() => setQuestions((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove question ${index + 1}`}>
                        <X size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ol>
                <button className="add-question" type="button" onClick={addQuestion}>
                  <Plus size={15} aria-hidden="true" /> Add a client question
                </button>
                <p className="human-signoff"><Link2 size={14} aria-hidden="true" /> Review and agree scope with the client before work starts.</p>
              </div>
            </div>
            <p className="feedback-line" role="status" aria-live="polite">{feedback}</p>
          </section>
        )}

        <footer className="page-footer">
          <span><LockKeyhole size={13} aria-hidden="true" /> Nothing is stored when you leave this page.</span>
          <span>BriefReady <span aria-hidden="true">·</span> evidence first, decisions by people</span>
        </footer>
      </main>
    </div>
  )
}

function FindingRow({ finding, index, onLocate }: {
  finding: ReviewFinding
  index: number
  onLocate: (finding: ReviewFinding) => void
}) {
  return (
    <li className={`finding-row finding-${finding.status}`}>
      <div className="finding-topline">
        <span className="finding-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h3>{finding.label}</h3>
        <span className={`status-label status-${finding.status}`}>
          <span className="status-symbol" aria-hidden="true">{finding.status === 'confirmed' ? <Check size={12} /> : finding.status === 'unclear' ? <span>?</span> : <span>—</span>}</span>
          {STATUS_LABEL[finding.status]}
        </span>
      </div>
      <p className="finding-note">{finding.note}</p>
      {finding.evidence ? (
        <button className="evidence-quote" type="button" onClick={() => onLocate(finding)} aria-label={`Locate source phrase in request: ${finding.evidence}`}>
          <span className="quote-mark" aria-hidden="true">“</span>
          <span>{finding.evidence}</span>
          <span className="evidence-action">Show in request</span>
        </button>
      ) : (
        <p className="missing-note">No supporting phrase in the request.</p>
      )}
    </li>
  )
}

export default App
