import { describe, expect, it } from 'vitest'
import { analyzeRequest, syncDeliverablesInDraft } from './analysis'

describe('analyzeRequest', () => {
  it('keeps every quoted finding as an exact substring of the request', () => {
    const request = 'Build a landing page for busy parents. The budget is $3,000. Due 12 Dec 2026.'
    const analysis = analyzeRequest(request)
    const sourced = analysis.findings.filter((finding) => finding.status !== 'missing')

    expect(sourced.length).toBeGreaterThan(0)
    for (const finding of sourced) {
      expect(finding.evidence).toBeTruthy()
      expect(request.slice(finding.evidenceStart, finding.evidenceEnd)).toBe(finding.evidence)
      expect(request.includes(finding.evidence ?? '')).toBe(true)
    }
  })

  it('confirms specific scope and audience while keeping approximate money and relative timing unclear', () => {
    const analysis = analyzeRequest(
      'Build a landing page for busy parents. It should be ready next month. The price is around $2,500.',
    )
    const findings = new Map(analysis.findings.map((finding) => [finding.id, finding]))

    expect(findings.get('scope')?.status).toBe('confirmed')
    expect(findings.get('audience')?.status).toBe('confirmed')
    expect(findings.get('deadline')?.status).toBe('unclear')
    expect(findings.get('budget')?.status).toBe('unclear')
  })

  it('keeps background assets and questions unclear while confirming explicit website requests', () => {
    const background = analyzeRequest('I have a website already.')
    const backgroundFindings = new Map(background.findings.map((finding) => [finding.id, finding]))

    expect(backgroundFindings.get('scope')?.status).toBe('unclear')
    expect(backgroundFindings.get('platform')?.status).toBe('unclear')
    expect(background.checklist.map((item) => item.text.toLowerCase())).not.toContain('website')
    expect(background.draft).toContain('Project / scope: To be confirmed')
    expect(background.draft).toContain('Platform and devices: To be confirmed')

    const requested = analyzeRequest('Build a website.')
    const requestedFindings = new Map(requested.findings.map((finding) => [finding.id, finding]))
    expect(requestedFindings.get('scope')?.status).toBe('confirmed')
    expect(requestedFindings.get('platform')?.status).toBe('confirmed')
    expect(requested.checklist.map((item) => item.text.toLowerCase())).toContain('website')

    const politeRequest = analyzeRequest('Can you build a website?')
    const politeFindings = new Map(politeRequest.findings.map((finding) => [finding.id, finding]))
    expect(politeFindings.get('scope')?.status).toBe('confirmed')
    expect(politeFindings.get('platform')?.status).toBe('confirmed')
    expect(politeRequest.checklist.map((item) => item.text.toLowerCase())).toContain('website')

    const question = analyzeRequest('Do you want a website?')
    const questionFindings = new Map(question.findings.map((finding) => [finding.id, finding]))
    expect(questionFindings.get('scope')?.status).toBe('unclear')
    expect(questionFindings.get('platform')?.status).toBe('unclear')
    expect(question.checklist.map((item) => item.text.toLowerCase())).not.toContain('website')
  })

  it('rejects impossible and ambiguous dates while accepting a valid leap day', () => {
    for (const request of [
      'The deadline is 2026-99-99.',
      'The deadline is 2026-02-29.',
      'The deadline is no later than 2026-99-99.',
      'The deadline is 04/05/2026.',
    ]) {
      const deadline = analyzeRequest(request).findings.find((finding) => finding.id === 'deadline')
      expect(deadline?.status).toBe('unclear')
    }

    const leapDay = analyzeRequest('The deadline is 2024-02-29.')
    expect(leapDay.findings.find((finding) => finding.id === 'deadline')?.status).toBe('confirmed')
  })

  it('keeps conflicting concrete budget values unclear and quotes the full conflicting excerpt', () => {
    const request = 'Budget is $3,000. Actually, the budget is $5,000.'
    const analysis = analyzeRequest(request)
    const budget = analysis.findings.find((finding) => finding.id === 'budget')

    expect(budget?.status).toBe('unclear')
    expect(budget?.note).toContain('Conflicting values')
    expect(request.slice(budget?.evidenceStart, budget?.evidenceEnd)).toBe(budget?.evidence)
    expect(budget?.evidence).toContain('$3,000')
    expect(budget?.evidence).toContain('$5,000')
  })

  it('does not confirm a requirement that the request explicitly negates', () => {
    const analysis = analyzeRequest('Do not build a website.')
    const findings = new Map(analysis.findings.map((finding) => [finding.id, finding]))

    expect(findings.get('scope')?.status).toBe('unclear')
    expect(findings.get('platform')?.status).toBe('unclear')
    expect(findings.get('scope')?.note).toContain('negates')
    expect(findings.get('platform')?.note).toContain('negates')
  })

  it('uses the explicit audience clause rather than a project phrase such as “for my meal app”', () => {
    const analysis = analyzeRequest('Build a landing page for my meal app. The page should help busy parents plan dinners faster.')
    const audience = analysis.findings.find((finding) => finding.id === 'audience')

    expect(audience?.status).toBe('confirmed')
    expect(audience?.evidence).toBe('The page should help busy parents plan dinners faster.')
  })

  it('flags vague language without upgrading it to confirmed', () => {
    const request = 'Make it modern and simple. It should be ready ASAP.'
    const analysis = analyzeRequest(request)
    const design = analysis.findings.find((finding) => finding.id === 'design')
    const deadline = analysis.findings.find((finding) => finding.id === 'deadline')

    expect(analysis.vagueFlags.map((flag) => flag.phrase)).toEqual(['modern', 'simple', 'ASAP'])
    expect(design?.status).toBe('unclear')
    expect(deadline?.status).toBe('unclear')
    expect(analysis.vagueFlags.every((flag) => request.slice(flag.start, flag.end) === flag.phrase)).toBe(true)
  })

  it('keeps absent requirements marked To be confirmed in the editable brief', () => {
    const analysis = analyzeRequest('Build a website.')
    const findings = new Map(analysis.findings.map((finding) => [finding.id, finding]))

    expect(findings.get('budget')?.status).toBe('missing')
    expect(findings.get('deadline')?.status).toBe('missing')
    expect(analysis.draft).toContain('Budget: To be confirmed')
    expect(analysis.draft).toContain('Target date: To be confirmed')
    expect(analysis.draft).toContain('OPEN DECISIONS')
  })

  it('replaces the brief checklist with the current edited checklist content', () => {
    const draft = 'PROJECT BRIEF\n\nDELIVERABLES CHECKLIST\n- [ ] Original item\n\nOPEN DECISIONS\n- Budget: To be confirmed'
    const updated = syncDeliverablesInDraft(draft, [
      { id: 'one', text: 'Edited deliverable', checked: false },
      { id: 'two', text: 'Added deliverable', checked: true },
    ])

    expect(updated).toContain('- [ ] Edited deliverable\n- [x] Added deliverable')
    expect(updated).not.toContain('Original item')
    expect(updated).toContain('OPEN DECISIONS\n- Budget: To be confirmed')
  })

  it('ranks high-impact open questions first and caps the list at five', () => {
    const analysis = analyzeRequest('Make it look modern and add Instagram.')

    expect(analysis.questions).toHaveLength(5)
    expect(analysis.questions[0]?.priority).toBe(1)
    expect(analysis.questions.some((question) => question.topic === 'Timing')).toBe(true)
    expect(analysis.questions.every((question) => question.text.length > 10)).toBe(true)
  })

  it('suggests deliverables only from named phrases in the request', () => {
    const analysis = analyzeRequest('Include a weekly meal calendar, recipe cards, and favorites.')
    const suggestions = analysis.checklist.map((item) => item.text.toLowerCase())

    expect(suggestions).toContain('weekly meal calendar')
    expect(suggestions).toContain('recipe cards')
    expect(suggestions).toContain('favorites')
  })
})
