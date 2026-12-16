
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Schedule = {
  id: number
  schedule_date: string
  time_label: string
  start_time: string | null
  end_time: string | null
  room_name: string | null
  activity: string
  status: string
  sort_order: number
}

type TimeSlot = {
  label: string
  sourceLabels: string[]
  meal?: boolean
}

const dates = [
  '2027-03-06',
  '2027-03-07',
  '2027-03-08',
  '2027-03-09',
  '2027-03-10',
]

const rooms = [
  'ホール桜(左)',
  'ホール桜(右)',
  'ホール葵',
  '乾燥室A',
  '乾燥室B',
  '乾燥室C',
  '101',
  '102',
  '103',
]

const timeSlotsByDate: Record<string, TimeSlot[]> = {
  '2027-03-06': [
    { label: '9:00-12:00', sourceLabels: ['朝 9:00-10:30', '朝 10:30-12:00'] },
    { label: '昼食 12:15', sourceLabels: ['昼食 12:15'], meal: true },
    { label: '13:30-18:00', sourceLabels: ['昼 13:30-15:30', '昼 15:30-18:00'] },
    { label: '夕食 18:15', sourceLabels: ['夕食 18:15'], meal: true },
    { label: '19:30-22:30', sourceLabels: ['夜 19:30-21:00', '夜 21:00-22:30'] },
    { label: '22:30-', sourceLabels: ['深夜 22:30-'] },
  ],

  '2027-03-07': [
    { label: '9:00-12:00', sourceLabels: ['朝 9:00-10:30', '朝 10:30-12:00'] },
    { label: '昼食 12:15', sourceLabels: ['昼食 12:15'], meal: true },
    { label: '13:30-17:30', sourceLabels: ['昼 13:30-15:30', '昼 15:30-17:30'] },
    { label: '夕食 17:45', sourceLabels: ['夕食 17:45'], meal: true },
    { label: '19:00-22:00', sourceLabels: ['夜 19:00-20:30', '夜 20:30-22:00'] },
    { label: '22:00-', sourceLabels: ['深夜 22:00-'] },
  ],

  '2027-03-08': [
    { label: '9:00-12:00', sourceLabels: ['朝 9:00-10:30', '朝 10:30-12:00'] },
    { label: '昼食 12:15', sourceLabels: ['昼食 12:15'], meal: true },
    { label: '13:30-17:30', sourceLabels: ['昼 13:30-15:30', '昼 15:30-17:30'] },
    { label: '夕食 17:45', sourceLabels: ['夕食 17:45'], meal: true },
    { label: '19:00-22:00', sourceLabels: ['夜 19:00-20:30', '夜 20:30-22:00'] },
    { label: '22:00-', sourceLabels: ['深夜 22:00-'] },
  ],

  '2027-03-09': [
    { label: '9:00-12:00', sourceLabels: ['朝 9:00-10:30', '朝 10:30-12:00'] },
    { label: '昼食 12:15', sourceLabels: ['昼食 12:15'], meal: true },
    { label: '13:30-17:30', sourceLabels: ['昼 13:30-15:30', '昼 15:30-17:30'] },
    { label: '夕食 17:45', sourceLabels: ['夕食 17:45'], meal: true },
    { label: '19:00-22:00', sourceLabels: ['夜 19:00-20:30', '夜 20:30-22:00'] },
    { label: '22:00-', sourceLabels: ['深夜 22:00-'] },
  ],

  '2027-03-10': [
    { label: '9:00-12:00', sourceLabels: ['朝 9:00-10:30', '朝 10:30-12:00'] },
    { label: '昼食 12:15', sourceLabels: ['昼食 12:15'], meal: true },
    { label: '13:30-17:30', sourceLabels: ['昼 13:30-15:30', '昼 15:30-17:30'] },
    { label: '夕食 17:45', sourceLabels: ['夕食 17:45'], meal: true },
    { label: '19:00-22:00', sourceLabels: ['夜 19:00-20:30', '夜 20:30-22:00'] },
    { label: '22:00-', sourceLabels: ['深夜 22:00-'] },
  ],
}

// 予定の種類によって色を変更
function getScheduleColor(activity: string) {
  const name = activity.toLowerCase()

  if (name.includes('先生tutti')) {
    return '#ffdbad'
  }

  if (
    /\b(vn|va|vc|cb)\b/i.test(name) ||
    name.includes('弦分奏')
  ) {
    return '#ffcaca'
  }

  if (
    /\b(tp|trb|hr|parc)\b/i.test(name) ||
    name.includes('金打分奏')
  ) {
    return '#c9dcff'
  }

  if (
    /\b(fl|cl|ob|fg)\b/i.test(name) ||
    name.includes('木管分奏')
  ) {
    return '#c9f2d0'
  }

  return '#ffffff'
}

export default function Home() {
  const [selectedDate, setSelectedDate] = useState('2027-03-07')
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Supabaseから予定を取得
  useEffect(() => {
    async function getSchedules() {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .eq('schedule_date', selectedDate)
        .order('sort_order', { ascending: true })

      if (error) {
        console.error(error)
        setError(error.message)
        setSchedules([])
      } else {
        setSchedules(data || [])
      }

      setLoading(false)
    }

    getSchedules()
  }, [selectedDate])

  // 日付表示
  function formatDate(date: string) {
    const d = new Date(date + 'T00:00:00')
    return `${d.getMonth() + 1}/${d.getDate()}`
  }

  const timeSlots = timeSlotsByDate[selectedDate] || []

  return (
    <main style={mainStyle}>

      {/* タイトル */}
      <header style={titleStyle}>
        <div style={logoStyle}>
          <span>🟠</span>
          <span>🟢</span>
        </div>

        <h1>
          Reservation
          <br />
          System
        </h1>
      </header>

      {/* メニュー */}
      <nav style={menuContainerStyle}>
        <Link href="/photo-collage" style={menuStyle}>
          <span style={iconStyle}>▧</span>
          <span>フォトコラージュ</span>
        </Link>

        <Link href="/practice-room" style={menuStyle}>
          <span style={iconStyle}>✚</span>
          <span>合宿練習部屋予約</span>
        </Link>

        <Link href="/nomikai-list" style={menuStyle}>
          <span style={iconStyle}>●</span>
          <span>合宿飲み部屋リスト</span>
        </Link>
      </nav>

      {/* スケジュール */}
      <section>

        {/* 日付選択 */}
        <div style={dateContainerStyle}>
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={dateSelectStyle}
          >
            {dates.map(date => (
              <option key={date} value={date}>
                {formatDate(date)}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <p style={messageStyle}>
            スケジュールを読み込み中...
          </p>
        )}

        {!loading && error && (
          <div style={errorStyle}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <div style={tableScrollStyle}>
            <table style={tableStyle}>

              <thead>
                <tr>
                  <th style={timeHeaderStyle}>時間</th>

                  {rooms.map(room => (
                    <th key={room} style={roomHeaderStyle}>
                      {room}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {timeSlots.map(slot => (
                  <tr key={slot.label}>

                    <th
                      style={{
                        ...timeCellStyle,
                        ...(slot.meal ? compactTimeCellStyle : {}),
                      }}
                    >
                      {slot.label}
                    </th>

                    {rooms.map(room => {

                      const events = schedules.filter(
                        item =>
                          slot.sourceLabels.includes(item.time_label.trim()) &&
                          item.room_name?.trim() === room
                      )

                      return (
                        <td
                          key={room}
                          style={{
                            ...eventCellStyle,
                            ...(slot.meal ? compactEventCellStyle : {}),
                          }}
                        >
                          {events.map(event => (
                            <div
                              key={event.id}
                              style={{
                                ...activityStyle,
                                backgroundColor: getScheduleColor(
                                  event.activity || ''
                                ),
                              }}
                            >
                              {event.activity}

                              {event.status === '仮' && (
                                <small style={statusStyle}>
                                  （仮）
                                </small>
                              )}
                            </div>
                          ))}

                        </td>
                      )
                    })}

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>
    </main>
  )
}

/* デザイン */

const mainStyle = {
  minHeight: '100vh',
  backgroundColor: '#fff3c5',
  padding: '45px 20px',
  color: '#171717',
  fontFamily: 'serif',
}

const titleStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '15px',
  marginBottom: '55px',
}

const logoStyle = {
  display: 'flex',
  flexDirection: 'column' as const,
  fontSize: '32px',
  lineHeight: '25px',
}

const menuContainerStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '30px',
  flexWrap: 'wrap' as const,
  marginBottom: '65px',
}

const menuStyle = {
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  gap: '8px',
  textDecoration: 'none',
  color: '#171717',
  fontWeight: 'bold',
  fontSize: '13px',
}

const iconStyle = {
  width: '60px',
  height: '60px',
  borderRadius: '18px',
  backgroundColor: 'white',
  border: '5px solid #f2a900',
  boxShadow: '0 0 8px #e9a300',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '35px',
  color: '#e9a300',
}

const dateContainerStyle = {
  marginBottom: '20px',
}

const dateSelectStyle = {
  fontSize: '28px',
  fontWeight: 'bold',
  border: 'none',
  backgroundColor: 'transparent',
  cursor: 'pointer',
  fontFamily: 'serif',
}

const tableScrollStyle = {
  width: '100%',
  overflowX: 'auto' as const,
  backgroundColor: 'white',
}

const tableStyle = {
  borderCollapse: 'collapse' as const,
  minWidth: '1300px',
  width: '100%',
  tableLayout: 'fixed' as const,
}

const timeHeaderStyle = {
  padding: '12px',
  border: '1px solid #888',
  backgroundColor: '#fff3c5',
  minWidth: '130px',
  position: 'sticky' as const,
  left: 0,
  zIndex: 2,
}

const roomHeaderStyle = {
  padding: '12px',
  border: '1px solid #888',
  backgroundColor: '#ffffff',
  minWidth: '130px',
}

const timeCellStyle = {
  padding: '18px 10px',
  border: '1px solid #888',
  backgroundColor: '#fff3c5',
  fontSize: '14px',
  minWidth: '130px',
  position: 'sticky' as const,
  left: 0,
  zIndex: 1,
}

const eventCellStyle = {
  padding: '0px',
  border: '1px solid #888',
  textAlign: 'center' as const,
  minWidth: '130px',
  height: '55px',
  fontSize: '14px',
  verticalAlign: 'middle' as const,
  backgroundColor: '#ffffff',
}

const compactTimeCellStyle = {
  padding: '4px 10px',
  height: '25px',
  fontSize: '12px',
}

const compactEventCellStyle = {
  padding: '0px',
  height: '25px',
  fontSize: '12px',
}

const activityStyle = {
  padding: '10px 5px',
  margin: '0px',
  whiteSpace: 'normal' as const,
  boxSizing: 'border-box' as const,
  width: '100%',
  borderRadius: '0px',
}

const statusStyle = {
  display: 'block',
  color: '#888',
  fontSize: '11px',
  marginTop: '4px',
}

const messageStyle = {
  padding: '20px',
  textAlign: 'center' as const,
}

const errorStyle = {
  padding: '15px',
  backgroundColor: '#ffe0e0',
  color: '#a00000',
  borderRadius: '8px',
}
