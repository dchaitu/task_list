import { Oval} from "react-loader-spinner";


const Loader = () => (
        <div className="flex container-fluid justify-center items-center h-screen">
            <Oval
                height="80"
                width="80"
                color="white"
                secondaryColor="black"
                ariaLabel="loading"
            />
        </div>
    );


export default Loader;