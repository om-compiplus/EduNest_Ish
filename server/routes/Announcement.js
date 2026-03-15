const express = require("express")
const router = express.Router()
const { auth } = require("../middleware/auth")
const { createAnnouncement, getCourseAnnouncements, markAnnouncementRead, deleteAnnouncement } = require("../controllers/Announcement")
router.post("/create", auth, createAnnouncement)
router.get("/", auth, getCourseAnnouncements)
router.post("/read", auth, markAnnouncementRead)
router.post("/delete", auth, deleteAnnouncement)
module.exports = router
