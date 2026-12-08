const router = require("express").Router();
const c = require("../controllers/movieController");
const requireAuth = require("../middleware/auth");

router.use(requireAuth);

router.get("/search", c.search);
router.get("/movies", c.list);
router.get("/movies/:id", c.get);
router.post("/movies", c.add);
router.put("/movies/:id", c.update);
router.delete("/movies/:id", c.remove);

module.exports = router;
