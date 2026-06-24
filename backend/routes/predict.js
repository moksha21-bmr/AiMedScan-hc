const followUpDB = require("../data/followUpQuestions");

router.post("/predict/followup", (req, res) => {


  // limit number of questions
  questions = questions.slice(0,4);

  res.json({
    success: true,
    data: {
      followUpQuestions: questions
    }
  });

});