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
// FRONTEND/src/components/RoomPage.js - Enhanced version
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
  const [absentStudents, setAbsentStudents] = useState({});
  const [showAbsentConfirmation, setShowAbsentConfirmation] = useState(false);
  const [unscoredList, setUnscoredList] = useState([]);

  useEffect(() => {
    // Load judge name from localStorage if exists
    const savedJudgeName = localStorage.getItem('judgeName');
    if (savedJudgeName) {
      setJudgeName(savedJudgeName);
    }
    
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
          const absentStatus = {};
          
          Object.keys(savedScores).forEach(studentId => {
            if (savedScores[studentId].isAbsent) {
              absentStatus[studentId] = true;
            } else {
              reconstructedScores[studentId] = savedScores[studentId].componentScores;
              savedStatus[studentId] = true;
            }
          });
          
          setStudentScores(reconstructedScores);
          setScoreSaved(savedStatus);
          setAbsentStudents(absentStatus);
          console.log('Loaded saved scores for', Object.keys(savedScores).length, 'students');
        }
      }
    } catch (error) {
      console.error('Error loading saved scores:', error);
    }
  };

  const handleMarkAbsent = async (student) => {
    if (!judgeName.trim()) {
      alert('Please enter your judge name before marking attendance.');
      return;
    }

    const isCurrentlyAbsent = absentStudents[student.id];
    
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/markAbsent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomNumber: roomId,
          studentId: student.id,
          studentName: student.name,
          judgeName: judgeName.trim(),
          isAbsent: !isCurrentlyAbsent
        }),
      });

      if (response.ok) {
        if (!isCurrentlyAbsent) {
          // Mark as absent
          setAbsentStudents({ ...absentStudents, [student.id]: true });
          // Remove any scores for this student
          const newScores = { ...studentScores };
          delete newScores[student.id];
          setStudentScores(newScores);
          setScoreSaved({ ...scoreSaved, [student.id]: false });
        } else {
          // Mark as present
          const newAbsent = { ...absentStudents };
          delete newAbsent[student.id];
          setAbsentStudents(newAbsent);
        }
      }
    } catch (error) {
      console.error('Error marking absent:', error);
      alert('Error updating attendance status');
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

    // Save judge name to localStorage
    localStorage.setItem('judgeName', judgeName.trim());

    const student = students.find(s => s.id === selectedStudent.id);
    const componentScores = studentScores[selectedStudent.id];
    const weightedMean = calculateWeightedMean(componentScores);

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
    // Find unscored students (not marked absent and no scores saved)
    const unscoredStudents = students.filter(student => 
      !absentStudents[student.id] && !scoreSaved[student.id]
    );
    
    if (unscoredStudents.length > 0) {
      setUnscoredList(unscoredStudents);
      setShowAbsentConfirmation(true);
      return;
    }

    proceedWithFinalSubmission();
  };

  const handleAbsentConfirmation = (proceedAnyway) => {
    setShowAbsentConfirmation(false);
    
    if (proceedAnyway) {
      // Mark unscored students as absent automatically
      const newAbsent = { ...absentStudents };
      unscoredList.forEach(student => {
        newAbsent[student.id] = true;
      });
      setAbsentStudents(newAbsent);
      
      // Save absent status for these students
      unscoredList.forEach(student => {
        fetch(`${process.env.REACT_APP_BACKEND_URL}/api/markAbsent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomNumber: roomId,
            studentId: student.id,
            studentName: student.name,
            judgeName: judgeName.trim(),
            isAbsent: true
          }),
        });
      });
      
      setTimeout(() => proceedWithFinalSubmission(), 500);
    }
    setUnscoredList([]);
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

    // Only require best candidate if there are scored students
    const scoredStudents = students.filter(s => scoreSaved[s.id] && !absentStudents[s.id]);
    if (scoredStudents.length > 0 && !bestCandidate.trim()) {
      alert('Please select the best candidate before submitting.');
      return;
    }

    // Prepare final submission data
    const scoresData = {
      roomNumber: roomId,
      judgeName: trimmedName,
      bestCandidate: bestCandidate || 'N/A (All students absent)',
      scores: [],
      absentStudents: []
    };

    students.forEach(student => {
      if (absentStudents[student.id]) {
        scoresData.absentStudents.push({
          studentId: student.id,
          studentName: student.name
        });
      } else if (studentScores[student.id]) {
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
        <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', margin: '10px 0', borderRadius: '5px' }}>
          ✓ You have already submitted final scores for this room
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
            <div key={index} className="student-box" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button 
                className={scoreSaved[student.id] ? "saved" : ""} 
                onClick={() => handleStudentClick(student)}
                disabled={absentStudents[student.id]}
                style={{ 
                  backgroundColor: absentStudents[student.id] ? '#f8d7da' : (scoreSaved[student.id] ? '#d4edda' : '#f8f9fa'),
                  color: absentStudents[student.id] ? '#721c24' : (scoreSaved[student.id] ? '#155724' : '#212529'),
                  opacity: absentStudents[student.id] ? 0.7 : 1,
                  textDecoration: absentStudents[student.id] ? 'line-through' : 'none',
                  flex: 1
                }}
              >
                {student.name} {absentStudents[student.id] ? '(Absent)' : (scoreSaved[student.id] && '✓')}
              </button>
              <button
                onClick={() => handleMarkAbsent(student)}
                style={{
                  padding: '5px 10px',
                  backgroundColor: absentStudents[student.id] ? '#28a745' : '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
                title={absentStudents[student.id] ? 'Mark as Present' : 'Mark as Absent'}
              >
                {absentStudents[student.id] ? 'Present' : 'Absent'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {showAbsentConfirmation && (
        <div className="overlay">
          <div className="form-container" style={{ maxWidth: '500px' }}>
            <h3>⚠️ Unscored Students Detected</h3>
            <p>The following students have not been scored:</p>
            <ul style={{ textAlign: 'left', maxHeight: '200px', overflowY: 'auto' }}>
              {unscoredList.map(student => (
                <li key={student.id}>{student.name} (ID: {student.id})</li>
              ))}
            </ul>
            <p><strong>Would you like to:</strong></p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
              <button
                onClick={() => handleAbsentConfirmation(true)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#ffc107',
                  color: '#000',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Mark as Absent & Submit
              </button>
              <button
                onClick={() => handleAbsentConfirmation(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Go Back & Score Them
              </button>
            </div>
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
            onBlur={() => localStorage.setItem('judgeName', judgeName.trim())}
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
            {students.filter(s => !absentStudents[s.id]).map(student => (
              <option key={student.id} value={student.name}>{student.name}</option>
            ))}
          </select>
        </div>
      </div>

      <button 
        className="submit-button" 
        type="button" 
        onClick={handleSubmitAllScores}
        disabled={isLoading || hasSubmittedFinal}
      >
        {isLoading ? 'Submitting...' : hasSubmittedFinal ? 'Already Submitted' : 'Submit All Scores (Final)'}
      </button>
    </div>
  );
}

export default RoomPage;