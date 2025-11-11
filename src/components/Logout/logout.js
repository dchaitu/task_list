
import { useNavigate } from 'react-router-dom';
import {REST_API} from "../../constants/constants";

const Logout = (props) => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            const accessToken = localStorage.getItem('access_token');

            if (!accessToken) {
                navigate("/login");
            }
            // Get token from localStorage
            const response = await fetch(`${REST_API}/logout/`, {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                }
            });
            console.log(accessToken)


            if (response.ok ||accessToken) {
                // Remove the token from localStorage
                localStorage.removeItem('access_token');
                localStorage.removeItem('username');
                localStorage.removeItem('refresh');

                // Navigate to login page or any other page after logout
                navigate("/login");

                console.log("Logged out successfully");
            } else {
                console.error("Failed to log out");
            }
        } catch (error) {
            console.error("Logout error: ", error);
        }
    };

    return (
        <button className="w-full" onClick={handleLogout}>
            {props.children}
        </button>
    );
};

export default Logout;
