import React, { useCallback, useEffect, useState } from 'react'
import { createDiary, fetchDiaries, removeDiary } from './api/diaries.js'
import { supabase } from './lib/supabase.js'

const emotions = [
  { id: 'joy', label: '기쁨', symbol: '☀', color: 'yellow' },
  { id: 'calm', label: '평온', symbol: '≈', color: 'green' },
  { id: 'sad', label: '슬픔', symbol: '☂', color: 'blue' },
  { id: 'angry', label: '화남', symbol: '!', color: 'coral' },
  { id: 'anxious', label: '불안', symbol: '…', color: 'purple' },
]

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '날짜 정보 없음'
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export default function App() {
  const [diaries, setDiaries] = useState([])
  const [content, setContent] = useState('')
  const [emotion, setEmotion] = useState('calm')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(Boolean(supabase))
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const refreshDiaries = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    setError('')
    try {
      setDiaries(await fetchDiaries())
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshDiaries()
  }, [refreshDiaries])

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) {
      setError('일기 내용을 입력해 주세요.')
      return
    }
    if (trimmed.length > 500) {
      setError('일기는 500자 이내로 작성해 주세요.')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')
    try {
      await createDiary({ content: trimmed, emotion })
      setContent('')
      setNotice('오늘의 마음을 기록했습니다.')
      await refreshDiaries()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    setDeletingId(id)
    setError('')
    setNotice('')
    try {
      await removeDiary(id)
      setNotice('일기를 삭제했습니다.')
      await refreshDiaries()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeletingId(null)
    }
  }

  const visibleDiaries = filter === 'all'
    ? diaries
    : diaries.filter((diary) => diary.emotion === filter)

  return (
    <main className="diary-page">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="감정 일기 첫 화면">jh <span>마음 노트</span></a>
        <span className="today-label">{new Intl.DateTimeFormat('ko-KR', { dateStyle: 'full' }).format(new Date())}</span>
      </header>

      <section className="intro" id="top">
        <p className="kicker">A LITTLE SPACE FOR YOURSELF</p>
        <h1>오늘의 마음을<br /><span>가만히 들여다봐요.</span></h1>
        <p>잘한 일도, 어려웠던 순간도 괜찮아요.<br className="desktop-break" /> 지금 느끼는 감정을 있는 그대로 적어 보세요.</p>
      </section>

      <section className="write-card" aria-labelledby="write-title">
        <div className="section-heading">
          <div><p className="kicker">TODAY'S NOTE</p><h2 id="write-title">마음 기록하기</h2></div>
          <span className="leaf-mark" aria-hidden="true">✳</span>
        </div>
        {error && <p className="message message-error" role="alert">{error}</p>}
        {notice && <p className="message message-success" role="status">{notice}</p>}
        {!supabase ? (
          <div className="setup-notice" role="status">
            <strong>Supabase 설정이 필요합니다.</strong>
            <p><code>.env.example</code>을 참고해 <code>.env.local</code>에 URL과 publishable/anon key를 입력하고 개발 서버를 다시 시작해 주세요. 설정 전에는 데이터 요청을 보내지 않습니다.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <fieldset className="emotion-field">
              <legend>지금 가장 가까운 감정은 무엇인가요?</legend>
              <div className="emotion-options">
                {emotions.map((item) => (
                  <label className={`emotion-option ${item.color} ${emotion === item.id ? 'selected' : ''}`} key={item.id}>
                    <input type="radio" name="emotion" value={item.id} checked={emotion === item.id} onChange={() => setEmotion(item.id)} />
                    <span className="emotion-symbol" aria-hidden="true">{item.symbol}</span>
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="field-label" htmlFor="diary-content">오늘 있었던 일이나 마음을 적어 보세요.</label>
            <textarea id="diary-content" value={content} maxLength={500} onChange={(event) => setContent(event.target.value)} placeholder="한 문장이어도 충분해요." rows="5" required />
            <div className="form-footer"><span>{content.length} / 500자</span><button className="primary-button" type="submit" disabled={saving || loading}>{saving ? '저장 중…' : '기록 저장하기'}</button></div>
          </form>
        )}
      </section>

      <section className="entries-section" aria-labelledby="entries-title">
        <div className="section-heading entries-heading">
          <div><p className="kicker">YOUR JOURNAL</p><h2 id="entries-title">마음의 기록</h2></div>
          <label className="filter-label">감정
            <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="감정으로 일기 필터">
              <option value="all">전체</option>
              {emotions.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
        {loading && <p className="empty-state" role="status">기록을 불러오고 있어요…</p>}
        {!loading && !error && visibleDiaries.length === 0 && (
          <div className="empty-state"><span aria-hidden="true">⌁</span><p>{diaries.length ? '선택한 감정으로 남긴 기록이 없어요.' : '첫 번째 마음 기록을 기다리고 있어요.'}</p></div>
        )}
        <div className="entry-list">
          {visibleDiaries.map((diary) => {
            const item = emotions.find((entry) => entry.id === diary.emotion)
            return (
              <article className={`entry-card ${item?.color ?? ''}`} key={diary.id}>
                <div className="entry-meta"><span className="entry-emotion"><span aria-hidden="true">{item?.symbol ?? '◦'}</span> {item?.label ?? '기타'}</span><time dateTime={diary.created_at}>{formatDate(diary.created_at)}</time></div>
                <p className="entry-content">{diary.content}</p>
                <button className="delete-button" type="button" onClick={() => handleDelete(diary.id)} disabled={deletingId === diary.id} aria-label={`${formatDate(diary.created_at)} 일기 삭제`}>
                  {deletingId === diary.id ? '삭제 중…' : '삭제'}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <footer className="page-footer">나를 돌보는 일은, 오늘의 마음을 알아차리는 것부터.</footer>
    </main>
  )
}
