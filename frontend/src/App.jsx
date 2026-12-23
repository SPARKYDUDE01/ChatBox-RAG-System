import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import Home from "./pages/home";
import Register from "./pages/register";
import AdminLogin from "./pages/adminLogin";
import AdminDashboard from "./adminpages/adminDashboard";
import ChatBox from "./pages/chatbox";
import Dash from "./pages/dash";
import Admindash from "./adminpages/admindash";
import Chatlogs from "./adminpages/chatlogs" ;
import MyPDF from "./pages/mypdf";
import Userdetails from "./adminpages/userdetails";
import Documents from "./adminpages/documents";
import History from "./pages/history";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin/Dashboard" element={<AdminDashboard />} />
        <Route path="/home" element={<Home />} />

        <Route element={<Dash />}>
          <Route path="/mypdf" element={<MyPDF />} />
          <Route path="/chatbox" element={<ChatBox />} />
          <Route  path="/history" element={<History/>}/>
        </Route>

        <Route path="/admin" element={<Admindash />}>
          <Route path="chatlogs" element={<Chatlogs />} />
          <Route path="userdetails" element={<Userdetails />} />
          <Route path = "documents" element={<Documents/>}/>

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
