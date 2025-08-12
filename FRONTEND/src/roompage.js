// import React, { useEffect, useState } from 'react';
// import { useParams, Link } from 'react-router-dom';

// function RoomPage() {
//   const { roomId } = useParams();
//   const [students, setStudents] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [studentScores, setStudentScores] = useState({});
//   const [searchQuery, setSearchQuery] = useState('');
//   const [judgeName, setJudgeName] = useState('');
//   const [bestCandidate, setBestCandidate] = useState('');
//   const [scoreSaved, setScoreSaved] = useState(false);

//   useEffect(() => {
//     const fetchStudents = async () => {
//       try {
//         const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/rooms/${roomId}`); 
//        	console.log(`${process.env.REACT_APP_BACKEND_URL}/api/rooms/${roomId}`);
// 	 if (response.ok) {
//           const data = await response.json();
//           setStudents(data);
//         } else {
//           console.error('Failed to fetch students:', response.status);
//         }
//       } catch (error) {
//         console.error('Error fetching students:', error);
//       }
//     };

//     fetchStudents();
//   }, [roomId]);

//   const handleStudentClick = (student) => {
//     setSelectedStudent(student);
//     const initialScores = studentScores[student.id] || {
//       Attention: 50,
//       Discovery: 50,
//       Solution: 50,
//       Commitment: 50,
//       Objections: 50,
//       Non_Verbals: 50,
//     };
//     setStudentScores({ ...studentScores, [student.id]: initialScores });
//     setScoreSaved(false);
//   };

//   const handleCloseForm = () => {
//     setSelectedStudent(null);
//     if (!scoreSaved) {
//       setScoreSaved(true);
//     }
//   };

//   const handleSliderChange = (e, param) => {
//     const newScores = { ...studentScores };
//     newScores[selectedStudent.id][param] = parseInt(e.target.value);
//     setStudentScores(newScores);
//     setScoreSaved(false);
//   };

//   const handleSubmitScore = () => {
//     setStudentScores({ ...studentScores, [selectedStudent.id]: studentScores[selectedStudent.id] });
//     setSelectedStudent(null);
//     setScoreSaved(true);
//   };

//   const calculateWeightedMean = (scores) => {
//     const weights = {
//       Attention: 0.1,
//       Discovery: 0.4,
//       Solution: 0.2,
//       Commitment: 0.1,
//       Objections: 0.1,
//       Non_Verbals: 0.1,
//     };

//     let totalWeightedScore = 0;
//     let totalWeight = 0;

//     for (const [component, score] of Object.entries(scores)) {
//       totalWeightedScore += score * weights[component];
//       totalWeight += weights[component];
//     }

//     return totalWeightedScore / totalWeight;
//   };

//   const handleSubmitAllScores = () => {
//     // Check if any scores are missing
//     const missingScores = Object.keys(studentScores).find(studentId => {
//       const scoreValues = Object.values(studentScores[studentId]);
//       return scoreValues.includes(undefined);
//     });

//     if (missingScores) {
//       alert('Please fill all scores for each student before submitting.');
//       return;
//     }

//     const trimmedName = judgeName.trim();
//     // Check if judge name is missing or invalid
//     if (!trimmedName) {
//       alert('Please provide the judge name before submitting.');
//       return;
//     }

//     if (trimmedName.length < 2 || trimmedName.length > 50) {
//       alert('Judge name must be between 2 and 50 characters.');
//       return;
//     }

//     const validNameRegex = /^[A-Za-z\s'-]+$/;
//     if (!validNameRegex.test(trimmedName)) {
//       alert('Judge name contains invalid characters.');
//       return;
//     }

//     // Check if best candidate is not chosen
//     if (!bestCandidate.trim()) {
//       alert('Please select the best candidate before submitting.');
//       return;
//     }

//     // Proceed with submitting scores
//     const scoresData = {
//       roomNumber: roomId,
//       judgeName: trimmedName,
//       bestCandidate: bestCandidate,
//       scores: []
//     };

//     Object.keys(studentScores).forEach(studentId => {
//       const student = students.find(student => student.id === studentId);
//       const componentScores = studentScores[studentId];
//       const weightedMean = calculateWeightedMean(componentScores);

//       scoresData.scores.push({
//         studentName: student.name,
//         componentScores: componentScores,
//         weightedMean: weightedMean.toFixed(2) // Round to 2 decimal places
//       });
//     });

//     fetch(`${process.env.REACT_APP_BACKEND_URL}/api/submitAllScores`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(scoresData),
//     })
//       .then(response => {
//         if (response.ok) {
//           console.log('All scores submitted successfully');
//           setStudentScores({});
//           alert('All scores submitted successfully! Thank you.');
//         } else {
//           console.error('Failed to submit scores:', response.status);
//           alert('Failed to submit scores. Please try again later.');
//         }
//       })
//       .catch(error => {
//         console.error('Error submitting scores:', error);
//         alert('An error occurred while submitting scores. Please try again later.');
//       });
//   };

//   const filteredStudents = students.filter(student => {
//     const fullName = student.name.toLowerCase();
//     const query = searchQuery.toLowerCase();
//     return fullName.includes(query);
//   });

//   return (
//     <div className='student-container'>
//       <h2>ROOM {roomId}</h2>
//       <Link to="/">Back to Homepage</Link>
//       <input
//         type="text"
//         placeholder="Search students..."
//         value={searchQuery}
//         onChange={(e) => setSearchQuery(e.target.value)}
//       />
//       <div className="student-list-container">
//         <div className="student-list">
//           {filteredStudents.map((student, index) => (
//             <div key={index} className="student-box">
//               <button className={studentScores[student.id] && scoreSaved ? "saved" : ""} onClick={() => handleStudentClick(student)}>{student.name}</button>
//             </div>
//           ))}
//         </div>
//       </div>
//       {selectedStudent && (
//         <div className="overlay">
//           <div className="form-container">
//             <form>
//               <div className="form-group">
//                 <label htmlFor="firstName">Participant Name :</label>
//                 <input type="text" id="firstName" value={selectedStudent.name} readOnly />
//               </div>
//               {Object.entries(studentScores[selectedStudent.id] || {}).map(([param, value]) => (
//                 <div key={param} className="form-group">
//                   <label htmlFor={param}>{param[0].toUpperCase() + param.slice(1)}:</label>
//                   <input
//                     type="range"
//                     id={param}
//                     className="slider"
//                     min="0"
//                     max="100"
//                     value={value}
//                     onChange={(e) => handleSliderChange(e, param)}
//                   />
//                   <span>{value}</span>
//                 </div>
//               ))}
//               <div className="form-group">
//                 <label>Total Score:</label>
//                 <span className="total-score">
//                   {Object.values(studentScores[selectedStudent.id] || {}).reduce((acc, val) => acc + val, 0)}/600
//                 </span>
//               </div>
//               <button type="button" onClick={handleSubmitScore}>Save Score</button>
//               <button type="button" onClick={handleCloseForm}>Close</button>
//             </form>
//           </div>
//         </div>
//       )}
//       <div className="judge-form">
//         <div className="form-group">
//           <label htmlFor="judgeName">Judge Name:</label>
//           <input type="text" id="judgeName" value={judgeName} onChange={(e) => setJudgeName(e.target.value)} />
//         </div>
//         <div className="form-group">
//           <label htmlFor="bestCandidate">Best Candidate:</label>
//           <select id="bestCandidate" value={bestCandidate} onChange={(e) => setBestCandidate(e.target.value)}>
//             <option value="">Select</option>
//             {students.map(student => (
//               <option key={student.id} value={student.name}>{student.name}</option>
//             ))}
//           </select>
//         </div>
//       </div>
//       <button className="submit-button" type="button" onClick={handleSubmitAllScores}>
//         Submit All Scores
//       </button>
//     </div>
//   );
// }

// export default RoomPage;

// FRONTEND/src/components/RoomPage.js - Enhanced version
// FRONTEND/src/roompage.js - Complete Clean Version
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

function RoomPage() {
  const { roomId } = useParams();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentScores, setStudentScores] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [judgeName, setJudgeName] = useState('');
  const [bestCandidate, setBestCandidate] = useState('');
  const [scoreSaved, setScoreSaved] = useState({});
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentId, setNewStudentId] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [hasSubmittedFinal, setHasSubmittedFinal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showUnscoredConfirmation, setShowUnscoredConfirmation] = useState(false);
  const [unscoredList, setUnscoredList] = useState([]);
  const [showBestCandidateWarning, setShowBestCandidateWarning] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [roomId]);

  useEffect(() => {
    // Load previously saved scores when judge name is set
    if (judgeName) {
      loadSavedScores();
      checkPreviousSubmission();
    }
  }, [judgeName, roomId]);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/rooms/${roomId}`);
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      } else {
        console.error('Failed to fetch students:', response.status);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const loadSavedScores = async () => {
    if (!judgeName) return;
    
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/getSavedScores/${roomId}/${judgeName}`
      );
      if (response.ok) {
        const savedScores = await response.json();
        if (Object.keys(savedScores).length > 0) {
          // Reconstruct the scores state from saved data
          const reconstructedScores = {};
          const savedStatus = {};
          
          Object.keys(savedScores).forEach(studentId => {
            reconstructedScores[studentId] = savedScores[studentId].componentScores;
            savedStatus[studentId] = true;
          });
          
          setStudentScores(reconstructedScores);
          setScoreSaved(savedStatus);
          console.log('Loaded saved scores for', Object.keys(savedScores).length, 'students');
        }
      }
    } catch (error) {
      console.error('Error loading saved scores:', error);
    }
  };

  const checkPreviousSubmission = async () => {
    if (!judgeName) return;
    
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/checkSubmission/${roomId}/${judgeName}`
      );
      if (response.ok) {
        const data = await response.json();
        if (data.hasSubmitted) {
          setHasSubmittedFinal(true);
          if (data.submission) {
            setBestCandidate(data.submission.bestCandidate || '');
          }
        }
      }
    } catch (error) {
      console.error('Error checking submission:', error);
    }
  };

  const handleStudentClick = (student) => {
    // Check if this student already has saved scores
    if (scoreSaved[student.id]) {
      const confirmAction = window.confirm(
        `${student.name} has already been evaluated.\n\n` +
        `Weighted Score: ${calculateWeightedMean(studentScores[student.id]).toFixed(2)}\n\n` +
        `Would you like to:\n` +
        `• Click OK to modify/review the existing scores\n` +
        `• Click Cancel to keep current scores\n\n` +
        `Note: You can reset scores from within the scoring form.`
      );
      
      if (!confirmAction) {
        return; // User chose to keep current scores
      }
    }
    
    setSelectedStudent(student);
    const initialScores = studentScores[student.id] || {
      Attention: 50,
      Discovery: 50,
      Solution: 50,
      Commitment: 50,
      Objections: 50,
      Non_Verbals: 50,
    };
    setStudentScores({ ...studentScores, [student.id]: initialScores });
  };

  const handleCloseForm = () => {
    setSelectedStudent(null);
  };

  const handleSliderChange = (e, param) => {
    const newScores = { ...studentScores };
    newScores[selectedStudent.id][param] = parseInt(e.target.value);
    setStudentScores(newScores);
    setScoreSaved({ ...scoreSaved, [selectedStudent.id]: false });
  };

  const calculateWeightedMean = (scores) => {
    const weights = {
      Attention: 0.1,
      Discovery: 0.4,
      Solution: 0.2,
      Commitment: 0.1,
      Objections: 0.1,
      Non_Verbals: 0.1,
    };

    let totalWeightedScore = 0;
    let totalWeight = 0;

    for (const [component, score] of Object.entries(scores)) {
      totalWeightedScore += score * weights[component];
      totalWeight += weights[component];
    }

    return totalWeightedScore / totalWeight;
  };

  const handleSubmitScore = async () => {
    if (!judgeName.trim()) {
      alert('Please enter your judge name at the bottom of the page before saving scores.');
      return;
    }

    const student = students.find(s => s.id === selectedStudent.id);
    const componentScores = studentScores[selectedStudent.id];
    const weightedMean = calculateWeightedMean(componentScores);

    // Show confirmation dialog before saving
    const confirmSave = window.confirm(
      `Ready to save scores for ${student.name}?\n\n` +
      `Weighted Score: ${weightedMean.toFixed(2)}\n` +
      `• Attention: ${componentScores.Attention}\n` +
      `• Discovery: ${componentScores.Discovery}\n` +
      `• Solution: ${componentScores.Solution}\n` +
      `• Commitment: ${componentScores.Commitment}\n` +
      `• Objections: ${componentScores.Objections}\n` +
      `• Non-Verbals: ${componentScores.Non_Verbals}\n\n` +
      `Click OK to save or Cancel to continue editing.`
    );

    if (!confirmSave) {
      return; // User chose not to save yet
    }

    setIsLoading(true);
    
    try {
      // Save to database in real-time
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/saveScore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomNumber: roomId,
          studentId: selectedStudent.id,
          studentName: student.name,
          judgeName: judgeName.trim(),
          componentScores: componentScores,
          weightedMean: weightedMean.toFixed(2)
        }),
      });

      if (response.ok) {
        console.log('Score saved for', student.name);
        setScoreSaved({ ...scoreSaved, [selectedStudent.id]: true });
        setSelectedStudent(null);
        alert(`Score saved successfully for ${student.name}`);
      } else {
        alert('Failed to save score. Please try again.');
      }
    } catch (error) {
      console.error('Error saving score:', error);
      alert('An error occurred while saving score.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStudent = async () => {
    if (!newStudentId.trim() || !newStudentName.trim()) {
      alert('Please enter both student ID and name.');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/addStudent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomNumber: roomId,
          studentId: newStudentId.trim(),
          studentName: newStudentName.trim()
        }),
      });

      if (response.ok) {
        // Add to local state
        const newStudent = { id: newStudentId.trim(), name: newStudentName.trim() };
        setStudents([...students, newStudent]);
        
        // Clear form
        setNewStudentId('');
        setNewStudentName('');
        setShowAddStudent(false);
        
        alert('Student added successfully!');
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to add student.');
      }
    } catch (error) {
      console.error('Error adding student:', error);
      alert('An error occurred while adding student.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAllScores = () => {
    // Find unscored students
    const unscoredStudents = students.filter(student => !scoreSaved[student.id]);
    
    if (unscoredStudents.length > 0) {
      setUnscoredList(unscoredStudents);
      setShowUnscoredConfirmation(true);
      return;
    }

    proceedWithFinalSubmission();
  };

  const handleUnscoredConfirmation = (proceedAnyway) => {
    setShowUnscoredConfirmation(false);
    setUnscoredList([]);
    
    if (proceedAnyway) {
      // Check if best candidate is selected
      if (!bestCandidate.trim()) {
        setShowBestCandidateWarning(true);
      } else {
        proceedWithFinalSubmission();
      }
    }
  };

  const handleBestCandidateWarning = () => {
    setShowBestCandidateWarning(false);
    // User must go back and select best candidate - no option to proceed without it
  };

  const proceedWithFinalSubmission = () => {
    const trimmedName = judgeName.trim();
    if (!trimmedName) {
      alert('Please provide the judge name before submitting.');
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      alert('Judge name must be between 2 and 50 characters.');
      return;
    }

    const validNameRegex = /^[A-Za-z\s'-]+$/;
    if (!validNameRegex.test(trimmedName)) {
      alert('Judge name contains invalid characters.');
      return;
    }

    // Double-check best candidate is selected (should never reach here without it)
    if (!bestCandidate.trim()) {
      setShowBestCandidateWarning(true);
      return;
    }

    // Prepare final submission data - only include scored students
    const scoresData = {
      roomNumber: roomId,
      judgeName: trimmedName,
      bestCandidate: bestCandidate,
      scores: []
    };

    students.forEach(student => {
      if (studentScores[student.id] && scoreSaved[student.id]) {
        const componentScores = studentScores[student.id];
        const weightedMean = calculateWeightedMean(componentScores);

        scoresData.scores.push({
          studentName: student.name,
          componentScores: componentScores,
          weightedMean: weightedMean.toFixed(2)
        });
      }
    });

    setIsLoading(true);

    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/submitAllScores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(scoresData),
    })
      .then(response => {
        if (response.ok) {
          console.log('All scores submitted successfully');
          setHasSubmittedFinal(true);
          alert('All scores submitted successfully! Thank you.');
        } else {
          console.error('Failed to submit scores:', response.status);
          alert('Failed to submit scores. Please try again later.');
        }
      })
      .catch(error => {
        console.error('Error submitting scores:', error);
        alert('An error occurred while submitting scores. Please try again later.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleResetAllScores = () => {
    const confirmReset = window.confirm(
      '⚠️ WARNING: This will reset ALL scores for this room.\n\n' +
      'All your evaluations will be cleared and you will need to score all students again.\n\n' +
      'Are you sure you want to continue?'
    );
    
    if (confirmReset) {
      const doubleConfirm = window.confirm(
        'This action cannot be undone. Please confirm once more to reset all scores.'
      );
      
      if (doubleConfirm) {
        setStudentScores({});
        setScoreSaved({});
        setBestCandidate('');
        setHasSubmittedFinal(false);
        alert('All scores have been reset. You can now start fresh evaluation.');
      }
    }
  };

  const handleResetStudentScore = async () => {
    const student = selectedStudent;
    const confirmReset = window.confirm(
      `Are you sure you want to RESET all scores for ${student.name}?\n\n` +
      `This will clear all saved scores and you'll need to start over.`
    );
    
    if (confirmReset) {
      // Remove from local state
      const newScores = { ...studentScores };
      delete newScores[student.id];
      setStudentScores(newScores);
      
      const newSavedStatus = { ...scoreSaved };
      delete newSavedStatus[student.id];
      setScoreSaved(newSavedStatus);
      
      // Reset to default scores in the form
      setStudentScores({ 
        ...newScores, 
        [student.id]: {
          Attention: 50,
          Discovery: 50,
          Solution: 50,
          Commitment: 50,
          Objections: 50,
          Non_Verbals: 50,
        }
      });
      
      // Also remove from database
      if (judgeName.trim()) {
        try {
          const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/resetStudentScore`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              roomNumber: roomId,
              studentId: student.id,
              judgeName: judgeName.trim()
            }),
          });
          
          if (response.ok) {
            alert(`Scores reset for ${student.name}. Please enter new scores.`);
          }
        } catch (error) {
          console.error('Error resetting score:', error);
        }
      }
    }
  };

  const filteredStudents = students.filter(student => {
    const fullName = student.name.toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query);
  });

  return (
    <div className='student-container'>
      <h2>ROOM {roomId}</h2>
      <Link to="/">Back to Homepage</Link>
      
      {hasSubmittedFinal && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#fff3cd', 
          color: '#856404', 
          margin: '10px 0', 
          borderRadius: '5px',
          border: '1px solid #ffeaa7'
        }}>
          <strong>⚠️ Previous Submission Detected</strong>
          <p style={{ margin: '10px 0 0 0' }}>
            You have already submitted final scores for this room.
          </p>
          <p style={{ margin: '5px 0' }}>
            You can still re-evaluate individual students and submit again if needed.
          </p>
        </div>
      )}

      <button 
        onClick={() => setShowAddStudent(!showAddStudent)}
        style={{ margin: '10px 0', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
        disabled={isLoading}
      >
        {showAddStudent ? 'Cancel' : 'Add New Student'}
      </button>

      {showAddStudent && (
        <div style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px', margin: '10px 0' }}>
          <h3>Add New Student</h3>
          <input
            type="text"
            placeholder="Student ID (e.g., 123456789)"
            value={newStudentId}
            onChange={(e) => setNewStudentId(e.target.value)}
            style={{ margin: '5px', padding: '8px', width: '200px' }}
          />
          <input
            type="text"
            placeholder="Student Name"
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
            style={{ margin: '5px', padding: '8px', width: '200px' }}
          />
          <button 
            onClick={handleAddStudent}
            disabled={isLoading}
            style={{ margin: '5px', padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
          >
            {isLoading ? 'Adding...' : 'Add Student'}
          </button>
        </div>
      )}

      <input
        type="text"
        placeholder="Search students..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{ margin: '10px 0', padding: '8px', width: '300px' }}
      />

      <div className="student-list-container">
        <div className="student-list">
          {filteredStudents.map((student, index) => (
            <div key={index} className="student-box">
              <button 
                className={scoreSaved[student.id] ? "saved" : ""} 
                onClick={() => handleStudentClick(student)}
                style={{ 
                  backgroundColor: scoreSaved[student.id] ? '#d4edda' : '#f8f9fa',
                  color: scoreSaved[student.id] ? '#155724' : '#212529',
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #dee2e6',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '14px'
                }}
              >
                {student.name} {scoreSaved[student.id] && '✓'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {showUnscoredConfirmation && (
        <div className="overlay">
          <div className="form-container" style={{ maxWidth: '500px', textAlign: 'center' }}>
            <h3>⚠️ Incomplete Evaluation</h3>
            <p style={{ fontSize: '16px', marginBottom: '20px' }}>
              The following students have not been evaluated yet:
            </p>
            <div style={{ 
              backgroundColor: '#fff3cd', 
              border: '1px solid #ffc107', 
              borderRadius: '5px', 
              padding: '15px', 
              marginBottom: '20px',
              maxHeight: '200px',
              overflowY: 'auto'
            }}>
              {unscoredList.map((student, index) => (
                <div key={student.id} style={{ margin: '5px 0', fontWeight: 'bold' }}>
                  {index + 1}. {student.name}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px' }}>
              Please go back and score these students, or confirm to submit without their scores.
            </p>
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
              <button
                onClick={() => handleUnscoredConfirmation(false)}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                Go Back & Score
              </button>
              <button
                onClick={() => handleUnscoredConfirmation(true)}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {showBestCandidateWarning && (
        <div className="overlay">
          <div className="form-container" style={{ maxWidth: '500px', textAlign: 'center' }}>
            <h3>❌ Best Candidate Required</h3>
            <div style={{ 
              backgroundColor: '#f8d7da', 
              border: '1px solid #f5c6cb', 
              borderRadius: '5px', 
              padding: '20px', 
              marginBottom: '20px'
            }}>
              <p style={{ fontSize: '16px', margin: '0', fontWeight: 'bold' }}>
                You must select the best candidate before submitting.
              </p>
            </div>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px' }}>
              Please select the best performing student from the dropdown menu below before final submission.
            </p>
            <button
              onClick={handleBestCandidateWarning}
              style={{
                padding: '12px 40px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              OK, I'll Select Best Candidate
            </button>
          </div>
        </div>
      )}

      {selectedStudent && (
        <div className="overlay">
          <div className="form-container">
            <form>
              <div className="form-group">
                <label htmlFor="firstName">Participant Name:</label>
                <input type="text" id="firstName" value={selectedStudent.name} readOnly />
              </div>
              {Object.entries(studentScores[selectedStudent.id] || {}).map(([param, value]) => (
                <div key={param} className="form-group">
                  <label htmlFor={param}>{param.replace('_', ' ')}:</label>
                  <input
                    type="range"
                    id={param}
                    className="slider"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => handleSliderChange(e, param)}
                  />
                  <span>{value}</span>
                </div>
              ))}
              <div className="form-group">
                <label>Weighted Score:</label>
                <span className="total-score">
                  {calculateWeightedMean(studentScores[selectedStudent.id] || {}).toFixed(2)}
                </span>
              </div>
              <button 
                type="button" 
                onClick={handleSubmitScore}
                disabled={isLoading}
                style={{ backgroundColor: isLoading ? '#6c757d' : '#28a745' }}
              >
                {isLoading ? 'Saving...' : 'Save Score (Real-time)'}
              </button>
              <button 
                type="button" 
                onClick={handleResetStudentScore}
                style={{ backgroundColor: '#dc3545' }}
              >
                Reset Scores
              </button>
              <button type="button" onClick={handleCloseForm}>Close</button>
            </form>
          </div>
        </div>
      )}

      <div className="judge-form">
        <div className="form-group">
          <label htmlFor="judgeName">Judge Name:</label>
          <input 
            type="text" 
            id="judgeName" 
            value={judgeName} 
            onChange={(e) => setJudgeName(e.target.value)}
            placeholder="Enter your name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="bestCandidate">Best Candidate:</label>
          <select 
            id="bestCandidate" 
            value={bestCandidate} 
            onChange={(e) => setBestCandidate(e.target.value)}
          >
            <option value="">Select</option>
            {students.map(student => (
              <option key={student.id} value={student.name}>{student.name}</option>
            ))}
          </select>
        </div>
      </div>

      <button 
        className="submit-button" 
        type="button" 
        onClick={handleSubmitAllScores}
        disabled={isLoading}
        style={{
          backgroundColor: hasSubmittedFinal ? '#ffc107' : '#28a745',
          color: hasSubmittedFinal ? '#000' : '#fff'
        }}
      >
        {isLoading ? 'Submitting...' : hasSubmittedFinal ? 'Re-Submit Updated Scores' : 'Submit All Scores (Final)'}
      </button>
    </div>
  );
}

export default RoomPage;