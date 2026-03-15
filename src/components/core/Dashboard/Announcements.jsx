import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { FiBell, FiPlus, FiTrash2, FiCheck, FiX } from "react-icons/fi"
import { toast } from "react-hot-toast"
import { apiConnector } from "../../../services/apiConnector"
import { announcementEndpoints } from "../../../services/apis"

const { CREATE_API, GET_API, READ_API, DELETE_API } = announcementEndpoints

function timeAgo(d) {
  const diff = Date.now() - new Date(d)
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function Announcements({ courseId, isInstructor = false }) {
  const { token } = useSelector(s => s.auth)
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: "", message: "" })
  const [submitting, setSubmitting] = useState(false)
  const headers = { Authorization: `Bearer ${token}` }

  const fetchAnnouncements = async () => {
    try {
      const res = await apiConnector("GET", `${GET_API}?courseId=${courseId}`, null, headers)
      if (res.data.success) setAnnouncements(res.data.data)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { if (courseId) fetchAnnouncements() }, [courseId])

  const handleCreate = async () => {
    if (!form.title.trim() || !form.message.trim()) { toast.error("Title and message required"); return }
    setSubmitting(true)
    try {
      await apiConnector("POST", CREATE_API, { courseId, ...form }, headers)
      toast.success("Announcement sent to all enrolled students!")
      setForm({ title: "", message: "" }); setShowForm(false)
      fetchAnnouncements()
    } catch { toast.error("Failed to create announcement") }
    setSubmitting(false)
  }

  const handleMarkRead = async (announcementId) => {
    try {
      await apiConnector("POST", READ_API, { announcementId }, headers)
      setAnnouncements(a => a.map(ann => ann._id === announcementId ? { ...ann, isRead: true } : ann))
    } catch {}
  }

  const handleDelete = async (announcementId) => {
    try {
      await apiConnector("POST", DELETE_API, { announcementId }, headers)
      setAnnouncements(a => a.filter(ann => ann._id !== announcementId))
      toast.success("Deleted")
    } catch { toast.error("Failed to delete") }
  }

  const unreadCount = announcements.filter(a => !a.isRead).length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-richblack-5 font-semibold flex items-center gap-2">
          <FiBell className={unreadCount > 0 ? "text-yellow-50" : "text-richblack-400"} />
          Announcements
          {unreadCount > 0 && (
            <span className="bg-yellow-50 text-richblack-900 text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
          )}
        </h3>
        {isInstructor && (
          <button onClick={() => setShowForm(f => !f)}
            className="flex items-center gap-1.5 bg-yellow-50 text-richblack-900 text-xs font-bold px-3 py-2 rounded-lg hover:bg-yellow-100 transition-all">
            <FiPlus size={12} /> New Announcement
          </button>
        )}
      </div>

      {/* Create form (instructor only) */}
      {showForm && isInstructor && (
        <div className="bg-richblack-800 border border-richblack-700 rounded-2xl p-5 space-y-3">
          <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Announcement title"
            className="w-full bg-richblack-700 border border-richblack-600 text-richblack-5 placeholder-richblack-500 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-yellow-50 transition-all" />
          <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            placeholder="Write your message to students..."
            rows={4}
            className="w-full bg-richblack-700 border border-richblack-600 text-richblack-5 placeholder-richblack-500 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-yellow-50 transition-all resize-none" />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)} className="text-richblack-400 hover:text-richblack-200 text-sm px-4 py-2">Cancel</button>
            <button onClick={handleCreate} disabled={submitting}
              className="bg-yellow-50 text-richblack-900 font-bold text-sm px-5 py-2 rounded-xl hover:bg-yellow-100 disabled:opacity-50 transition-all">
              {submitting ? "Sending..." : "Send to All Students"}
            </button>
          </div>
        </div>
      )}

      {/* Announcements list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2].map(i => (
            <div key={i} className="bg-richblack-800 rounded-xl p-4 animate-pulse">
              <div className="h-4 bg-richblack-700 rounded w-1/3 mb-2" />
              <div className="h-3 bg-richblack-700 rounded" />
            </div>
          ))}
        </div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-8 text-richblack-500">
          <FiBell className="mx-auto text-3xl mb-2 opacity-30" />
          <p className="text-sm">No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map(ann => (
            <div key={ann._id}
              className={`rounded-xl border p-4 transition-all ${ann.isRead ? "bg-richblack-800 border-richblack-700" : "bg-yellow-50/5 border-yellow-50/20"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {!ann.isRead && <span className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" />}
                    <h4 className="text-richblack-5 font-semibold text-sm">{ann.title}</h4>
                  </div>
                  <p className="text-richblack-300 text-sm leading-relaxed">{ann.message}</p>
                  <p className="text-richblack-600 text-xs mt-2">{timeAgo(ann.createdAt)}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  {!ann.isRead && !isInstructor && (
                    <button onClick={() => handleMarkRead(ann._id)}
                      className="text-green-400 hover:text-green-300 p-1.5 rounded-lg hover:bg-green-400/10 transition-all" title="Mark as read">
                      <FiCheck size={14} />
                    </button>
                  )}
                  {isInstructor && (
                    <button onClick={() => handleDelete(ann._id)}
                      className="text-richblack-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-400/10 transition-all">
                      <FiTrash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
