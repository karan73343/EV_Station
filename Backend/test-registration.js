const axios = require('axios');

async function testRegistration() {
  try {
    const payload = {
      name: 'Test Admin 3',
      email: 'admin3@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      contactNumber: '9999999997',
      accountType: 'ADMIN',
      gender: 'Male',
      dateOfBirth: '1990-01-01'
    };

    console.log("Sending payload:", payload);
    const response = await axios.post('http://localhost:4000/api/auth/register', payload);
    console.log("Response:", response.data);
  } catch (error) {
    if (error.response) {
      console.error("Error Response:", error.response.data);
    } else {
      console.error("Error:", error.message);
    }
  }
}

testRegistration();
