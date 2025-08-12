// const express = require('express');
// const router = express.Router();

// module.exports = function(db) {
//   // Route for submitting all scores
//   router.post('/submitAllScores', async (req, res) => {
//     try {
//       const { roomNumber, judgeName, bestCandidate, scores } = req.body;

//       // Validate request data
//       if (!roomNumber || !judgeName || !bestCandidate || !scores || !Array.isArray(scores)) {
//         return res.status(400).json({ message: 'Invalid request data' });
//       }

//       // Print received data
//       console.log('Received scores data:');
//       console.log('Room Number:', roomNumber);
//       console.log('Judge Name:', judgeName);
//       console.log('Best Candidate:', bestCandidate);
//       console.log('Scores:', scores);

//       // Store the data in MongoDB
//       await db.collection('scores_buyer').insertOne({
//         roomNumber,
//         judgeName,
//         bestCandidate,
//         scores
//       });

//       // Respond with success message
//       res.status(201).json({ message: 'Scores received and stored successfully' });
//     } catch (error) {
//       console.error('Error receiving scores:', error);
//       res.status(500).json({ message: 'An error occurred while receiving and storing scores' });
//     }
//   });

//   return router;
// };


// BACKEND/routes/studentRoutes.js - Updated version
const express = require('express');
const router = express.Router();

module.exports = function(db) {
  
  // NEW ROUTE: Reset individual student score
  router.post('/resetStudentScore', async (req, res) => {
    try {
      const { roomNumber, studentId, judgeName } = req.body;

      if (!roomNumber || !studentId || !judgeName) {
        return res.status(400).json({ message: 'Invalid request data' });
      }

      console.log(`Resetting score for student ${studentId} by judge ${judgeName} in room ${roomNumber}`);

      // Delete the individual score record
      const result = await db.collection('individual_scores').deleteOne({
        roomNumber: parseInt(roomNumber),
        studentId: studentId,
        judgeName: judgeName
      });

      if (result.deletedCount > 0) {
        res.status(200).json({ message: 'Score reset successfully' });
      } else {
        res.status(404).json({ message: 'No score found to reset' });
      }
    } catch (error) {
      console.error('Error resetting score:', error);
      res.status(500).json({ message: 'Error resetting score' });
    }
  });

  // NEW ROUTE: Save individual student score (real-time saving)
  router.post('/saveScore', async (req, res) => {
    try {
      const { roomNumber, studentId, studentName, judgeName, componentScores, weightedMean } = req.body;

      // Validate request data
      if (!roomNumber || !studentId || !studentName || !judgeName || !componentScores) {
        return res.status(400).json({ message: 'Invalid request data' });
      }

      console.log('Saving individual score:', { roomNumber, studentId, judgeName });

      // Use upsert to update if exists, insert if new
      // This ensures we don't lose data when updating
      await db.collection('individual_scores').updateOne(
        { 
          roomNumber: parseInt(roomNumber), 
          studentId: studentId,
          judgeName: judgeName 
        },
        {
          $set: {
            studentName: studentName,
            componentScores: componentScores,
            weightedMean: weightedMean,
            lastUpdated: new Date()
          },
          $setOnInsert: {
            createdAt: new Date()
          }
        },
        { upsert: true }
      );

      res.status(200).json({ message: 'Score saved successfully' });
    } catch (error) {
      console.error('Error saving score:', error);
      res.status(500).json({ message: 'An error occurred while saving score' });
    }
  });

  // NEW ROUTE: Get all saved scores for a room and judge
  router.get('/getSavedScores/:roomNumber/:judgeName', async (req, res) => {
    try {
      const { roomNumber, judgeName } = req.params;
      
      const scores = await db.collection('individual_scores').find({
        roomNumber: parseInt(roomNumber),
        judgeName: judgeName
      }).toArray();

      // Convert array to object with studentId as key for easier frontend use
      const scoresMap = {};
      scores.forEach(score => {
        scoresMap[score.studentId] = {
          componentScores: score.componentScores,
          weightedMean: score.weightedMean
        };
      });

      res.status(200).json(scoresMap);
    } catch (error) {
      console.error('Error fetching saved scores:', error);
      res.status(500).json({ message: 'Error fetching saved scores' });
    }
  });

  // NEW ROUTE: Add a new student to a room
  router.post('/addStudent', async (req, res) => {
    try {
      const { roomNumber, studentId, studentName } = req.body;

      if (!roomNumber || !studentId || !studentName) {
        return res.status(400).json({ message: 'Invalid request data' });
      }

      // Check if student already exists in the room
      const room = await db.collection('allocations').findOne({ 
        roomNumber: parseInt(roomNumber) 
      });

      if (!room) {
        return res.status(404).json({ message: 'Room not found' });
      }

      // Check for duplicate
      const existingStudent = room.students.find(s => s.role === studentId);
      if (existingStudent) {
        return res.status(400).json({ message: 'Student ID already exists in this room' });
      }

      // Add the new student to the room
      await db.collection('allocations').updateOne(
        { roomNumber: parseInt(roomNumber) },
        { 
          $push: { 
            students: {
              role: studentId,
              Name: studentName
            }
          }
        }
      );

      res.status(200).json({ message: 'Student added successfully' });
    } catch (error) {
      console.error('Error adding student:', error);
      res.status(500).json({ message: 'Error adding student' });
    }
  });

  // EXISTING ROUTE: Submit all scores (best candidate is mandatory)
  router.post('/submitAllScores', async (req, res) => {
    try {
      const { roomNumber, judgeName, bestCandidate, scores } = req.body;

      // Validate request data - bestCandidate is REQUIRED
      if (!roomNumber || !judgeName || !bestCandidate || !scores || !Array.isArray(scores)) {
        return res.status(400).json({ message: 'Invalid request data - all fields including best candidate are required' });
      }

      console.log('Final submission - Room:', roomNumber, 'Judge:', judgeName);
      console.log('Students scored:', scores.length);
      console.log('Best Candidate:', bestCandidate);

      // Store the final submission in scores_buyer collection
      await db.collection('scores_buyer').insertOne({
        roomNumber: parseInt(roomNumber),
        judgeName,
        bestCandidate,
        scores,
        totalStudentsScored: scores.length,
        submittedAt: new Date()
      });

      // Optional: Mark individual scores as submitted
      await db.collection('individual_scores').updateMany(
        { 
          roomNumber: parseInt(roomNumber),
          judgeName: judgeName 
        },
        { 
          $set: { 
            isSubmitted: true,
            submittedAt: new Date()
          } 
        }
      );

      res.status(201).json({ message: 'Scores received and stored successfully' });
    } catch (error) {
      console.error('Error receiving scores:', error);
      res.status(500).json({ message: 'An error occurred while receiving and storing scores' });
    }
  });

  // NEW ROUTE: Check if judge has already submitted for a room
  router.get('/checkSubmission/:roomNumber/:judgeName', async (req, res) => {
    try {
      const { roomNumber, judgeName } = req.params;
      
      const submission = await db.collection('scores_buyer').findOne({
        roomNumber: parseInt(roomNumber),
        judgeName: judgeName
      });

      res.status(200).json({ 
        hasSubmitted: !!submission,
        submission: submission 
      });
    } catch (error) {
      console.error('Error checking submission:', error);
      res.status(500).json({ message: 'Error checking submission' });
    }
  });

  return router;
};