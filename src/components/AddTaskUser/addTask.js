import {REST_API} from "../../constants/constants";

const addTask = async (taskData) => {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
        console.log('User is not authenticated');
        return;
    }

    try {
        console.log("taskData:- ", taskData);
        const response = await fetch(
            `${REST_API}/add/`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,  // Pass the token in the Authorization header
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(taskData),
            }
        );

        console.log('TaskItem added successfully:', response);
        // navigate('/tasks');

    } catch (error) {
        console.error('Error adding task:', error);
    }
};

export default addTask;
