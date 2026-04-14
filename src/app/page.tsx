'use client'
import { useState, useRef } from 'react'
import styles from './page.module.css'

const SAMPLES = {
  ecomm: {
    desc: "Bold red banner ad. Headline: 'FLASH SALE — 50% OFF everything'. Subtext: 'Use code FLASH50 at checkout. Today only.' CTA button: 'Shop Now'. Shows a woman in a red dress. Urgency-focused, fashion-forward, young female audience.",
    lp: 'https://www.zara.com/us/en/woman-new-in-l1180.html',
  },
  saas: {
    desc: "Clean blue and white SaaS ad. Headline: 'Automate your workflows in minutes'. Subtext: 'Join 50,000+ teams. Free 14-day trial, no credit card.' CTA: 'Start Free Trial'. Dashboard screenshot visible. Professional, productivity-focused audience.",
    lp: 'https://monday.com',
  },
  fintech: {
    desc: "Dark gradient fintech ad. Headline: 'Earn 5.2% APY on your savings'. Subtext: 'FDIC insured. No fees. Open in 3 minutes.' CTA: 'Open Account'. Trust badges visible. Millennial money-savers, trust-focused.",
    lp: 'https://www.marcus.com/us/en',
  },
}

type AdTab = 'upload' | 'url' | 'describe'
type OutTab = 'preview' | 'analysis' | 'changes'

interface AnalysisData {
  headline: string
  cta: string
  offer: string
  audience: string
  tone: string
  tags: string[]
  cro_opportunities: string
}

interface Change {
  type: 'cro' | 'personal'
  title: string
  description: string
}

interface GeneratedData {
  analysis: AnalysisData
  changes: Change[]
  html: string
}

export default function Home() {
  const [adTab, setAdTab] = useState<AdTab>('describe')
  const [outTab, setOutTab] = useState<OutTab>('preview')
  const [adUrl, setAdUrl] = useState('')
  const [adDesc, setAdDesc] = useState(SAMPLES.saas.desc)
  const [lpUrl, setLpUrl] = useState(SAMPLES.saas.lp)
  const [imageData, setImageData] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [croFlags, setCroFlags] = useState(['hero', 'cta', 'social', 'urgency'])
  const [status, setStatus] = useState<{ msg: string; type: 'idle' | 'loading' | 'done' | 'error' }>({ msg: '', type: 'idle' })
  const [result, setResult] = useState<GeneratedData | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const toggleCro = (flag: string) => {
    setCroFlags((prev) => prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag])
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const data = ev.target?.result as string
      setImageData(data)
      setImagePreview(data)
    }
    reader.readAsDataURL(file)
  }

  const generate = async () => {
    let adContext = ''
    let imageBase64: string | null = null

    if (adTab === 'upload') {
      if (!imageData) { alert('Please upload an image.'); return }
      imageBase64 = imageData
      adContext = 'User uploaded an ad image.'
    } else if (adTab === 'url') {
      if (!adUrl.trim()) { alert('Please enter an image URL.'); return }
      adContext = `Ad image URL: ${adUrl}`
    } else {
      if (!adDesc.trim()) { alert('Please describe the ad.'); return }
      adContext = adDesc
    }

    if (!lpUrl.trim()) { alert('Please enter a landing page URL.'); return }

    setStatus({ msg: 'Step 1/4 — Analyzing ad creative...', type: 'loading' })
    setResult(null)

    try {
      await sleep(600)
      setStatus({ msg: 'Step 2/4 — Fetching landing page signals...', type: 'loading' })
      await sleep(500)
      setStatus({ msg: 'Step 3/4 — Generating personalized page...', type: 'loading' })

      const res = await fetch('/api/personalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adContext, landingUrl: lpUrl, croFlags, imageBase64 }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'API error')

      setStatus({ msg: 'Step 4/4 — Rendering preview...', type: 'loading' })
      await sleep(300)

      setResult(data)
      setOutTab('preview')
      setStatus({ msg: 'Done — personalized page ready', type: 'done' })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setStatus({ msg: `Error: ${message}`, type: 'error' })
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>

        <header className={styles.header}>
          <span className={styles.badge}>AI Landing Page Personalizer</span>
          <h1>Match your landing page to your ad creative</h1>
          <p>Input an ad + landing page URL → get a CRO-optimized, personalized page</p>
        </header>

        <div className={styles.grid}>
          {/* AD CREATIVE */}
          <div className={styles.card}>
            <div className={styles.cardLabel}><span>1</span> Ad creative</div>
            <div className={styles.tabRow}>
              {(['describe', 'url', 'upload'] as AdTab[]).map((t) => (
                <button key={t} className={`${styles.tab} ${adTab === t ? styles.tabActive : ''}`} onClick={() => setAdTab(t)}>
                  {t === 'describe' ? 'Describe ad' : t === 'url' ? 'Image URL' : 'Upload image'}
                </button>
              ))}
            </div>

            {adTab === 'describe' && (
              <div>
                <textarea rows={5} value={adDesc} onChange={(e) => setAdDesc(e.target.value)} placeholder="Headline, CTA, offer, colors, tone, audience..." />
                <div className={styles.sampleRow}>
                  <span className={styles.sampleLabel}>Samples:</span>
                  {(['ecomm', 'saas', 'fintech'] as const).map((k) => (
                    <button key={k} className={styles.sampleBtn} onClick={() => { setAdDesc(SAMPLES[k].desc); setLpUrl(SAMPLES[k].lp) }}>
                      {k === 'ecomm' ? 'E-commerce' : k === 'saas' ? 'SaaS' : 'Fintech'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {adTab === 'url' && (
              <input type="url" value={adUrl} onChange={(e) => setAdUrl(e.target.value)} placeholder="https://your-ad-image.com/ad.png" />
            )}

            {adTab === 'upload' && (
              <div>
                <div className={styles.uploadArea} onClick={() => fileRef.current?.click()}>
                  <div className={styles.uploadIcon}>↑</div>
                  <p>Click to upload ad image</p>
                  <p className={styles.uploadSub}>PNG, JPG, GIF up to 5MB</p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
                {imagePreview && <img src={imagePreview} alt="preview" className={styles.imgPreview} />}
              </div>
            )}
          </div>

          {/* LANDING PAGE */}
          <div className={styles.card}>
            <div className={styles.cardLabel}><span>2</span> Landing page URL</div>
            <input type="url" value={lpUrl} onChange={(e) => setLpUrl(e.target.value)} placeholder="https://your-landing-page.com" style={{ marginBottom: 12 }} />

            <div className={styles.sampleRow}>
              <span className={styles.sampleLabel}>Samples:</span>
              {(['ecomm', 'saas', 'fintech'] as const).map((k) => (
                <button key={k} className={styles.sampleBtn} onClick={() => setLpUrl(SAMPLES[k].lp)}>
                  {k === 'ecomm' ? 'Fashion' : k === 'saas' ? 'SaaS' : 'Fintech'}
                </button>
              ))}
            </div>

            <div className={styles.croBox}>
              <div className={styles.croTitle}>CRO focus areas</div>
              <div className={styles.croFlags}>
                {[['hero', 'Hero alignment'], ['cta', 'CTA matching'], ['social', 'Social proof'], ['urgency', 'Urgency/offer'], ['visual', 'Visual theme']].map(([flag, label]) => (
                  <label key={flag} className={styles.croFlag}>
                    <input type="checkbox" checked={croFlags.includes(flag)} onChange={() => toggleCro(flag)} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button className={styles.btnGenerate} onClick={generate} disabled={status.type === 'loading'}>
          {status.type === 'loading' ? 'Generating...' : 'Generate personalized landing page →'}
        </button>

        {status.type !== 'idle' && (
          <div className={styles.statusBar}>
            <div className={`${styles.dot} ${status.type === 'loading' ? styles.dotActive : status.type === 'error' ? styles.dotError : styles.dotDone}`} />
            <span>{status.msg}</span>
          </div>
        )}

        {result && (
          <div className={styles.output}>
            <div className={styles.outputHeader}>
              <div className={styles.outTabs}>
                {(['preview', 'analysis', 'changes'] as OutTab[]).map((t) => (
                  <button key={t} className={`${styles.outTab} ${outTab === t ? styles.outTabActive : ''}`} onClick={() => setOutTab(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              <button className={styles.regenBtn} onClick={generate}>Regenerate</button>
            </div>

            <div className={styles.outContent}>
              {outTab === 'preview' && (
                <iframe
                  className={styles.frame}
                  srcDoc={result.html}
                  sandbox="allow-scripts"
                  title="Personalized landing page preview"
                />
              )}

              {outTab === 'analysis' && (
                <div className={styles.analysisGrid}>
                  {[
                    ['Headline detected', result.analysis.headline],
                    ['Primary CTA', result.analysis.cta],
                    ['Offer / value prop', result.analysis.offer],
                    ['Target audience', result.analysis.audience],
                  ].map(([label, val]) => (
                    <div key={label} className={styles.anaCard}>
                      <h3>{label}</h3>
                      <p>{val}</p>
                    </div>
                  ))}
                  <div className={`${styles.anaCard} ${styles.anaFull}`}>
                    <h3>Tone &amp; visual theme</h3>
                    <p>{result.analysis.tone}</p>
                    <div className={styles.tagRow}>
                      {result.analysis.tags?.map((t) => <span key={t} className={styles.tag}>{t}</span>)}
                    </div>
                  </div>
                  <div className={`${styles.anaCard} ${styles.anaFull}`}>
                    <h3>CRO opportunities</h3>
                    <p>{result.analysis.cro_opportunities}</p>
                  </div>
                </div>
              )}

              {outTab === 'changes' && (
                <div className={styles.changesList}>
                  {result.changes?.map((c, i) => (
                    <div key={i} className={styles.changeItem}>
                      <div className={`${styles.changeIcon} ${c.type === 'cro' ? styles.iconCro : styles.iconPersonal}`}>
                        {c.type === 'cro' ? '↑' : '★'}
                      </div>
                      <div>
                        <div className={styles.changeTitle}>{c.title}</div>
                        <div className={styles.changeDesc}>{c.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)) }
