import { HashRouter, Route, Routes } from "react-router-dom"
import Loginpage from "./pages/Loginpage"
import { Slide, ToastContainer } from "react-toastify"
import AdminHomePage from "./pages/admin/AdminHomePage"
import HomePage from "./pages/HomePage"
import EmployPage from "./pages/admin/EmployPage"
import AgencyPage from "./pages/admin/AgencyPage"
//admin
import AdminLayout from "./layout/AdminLayout"
import AllLeadsPage from "./pages/admin/AllLeadsPage"
import AdminLeadPage from "./pages/admin/AdminLeadPage"




import AiLayout from "./layout/AiLayout"
import { Provider } from "react-redux"
import store from "./store/configstore"
import Imagegeneration from "./pages/ai/Imagegeneration"
import Chatgeneration from "./pages/ai/Chatgeneration"
import AiHomePage from "./pages/ai/AiHomePage"

/////EMP

import EmpLayout from "./layout/EmpLayout"
import CreateIntaPage from "./pages/emp/CreateIntaPage"
import AllInstaAcc from "./pages/emp/AllInstaAcc"

import InstaPage from "./pages/emp/InstaPage"
// import InstaPostPage from "./pages/emp/InstaPostPage"
import PostPAge from "./pages/emp/PostPAge"
import CreateInstaPost from "./pages/emp/CreateInstaPost"
import Messages from "./pages/emp/Messages"

////Agency
import AgencyLAyout from "./layout/AgencyLAyout"
import CreateLeads from "./pages/agency/CreateLeads"
import AllLeads from "./pages/agency/AllLeads"
import MyLeads from "./pages/agency/MyLeads"
import LeadPage from "./pages/agency/LeadPage"
import FollowUp from "./pages/agency/FollowUp"
import SettingPage from "./pages/agency/SettingPage"
import MessagePage from "./pages/MessagePage"
import Createmeet from "./pages/Createmeet"
import Meetingpage from "./pages/Meetingpage"


import DefaultMessage from "./components/DefaultMessage"
import MessageCompo from "./components/MessageCompo"

import TaskPage from "./pages/TaskPage"
import OnBoardpage from "./pages/admin/OnBoardpage"
import OnBoardFullPage from "./pages/admin/OnBoardFullPage"
import CreaetClients from "./pages/admin/CreaetClients"
import LoginPageClient from "./pages/client/LoginPageClient"
import ClientLayout from "./layout/ClientLayout"
import ClientHomePage from "./pages/client/ClientHomePage"
import LeadRequClientPage from "./pages/client/LeadRequClientPage"
import CreateLeadsPage from "./pages/client/CreateLeadsPage"
import ClientLeadPage from "./pages/client/ClientLeadPage"
import ClientSingleLead from "./pages/client/ClientSingleLead"
import ClientUser from "./pages/client/ClientUser"
import SubClientLayout from "./layout/SubClientLayout"
import SubClientHomePage from "./pages/SubClient/SubClientHomePage"
import SubCreateLeadsPage from "./pages/SubClient/SubCreateLeadsPage"
import SubClientLeadPage from "./pages/SubClient/SubClientLeadPage"
import SubClientSingleLead from "./pages/SubClient/SubClientSingleLead"
import OnBoardPageAgency from "./pages/agency/OnBoardPageAgency"
import OnBoardFullPageAgency from "./pages/agency/OnBoardFullPageAgency"
import AgencyHomePage from "./pages/agency/AgencyHomePage"
import AcademyLeads from "./pages/academy/AcademyLeads"
import AcademyLeadfullPage from "./pages/academy/AcademyLeadfullPage"
import AdminGetPage from "./pages/academy/AdminGetPage"
import CreateAdmin from "./pages/academy/CreateAdmin"
import EditAdmin from "./pages/academy/EditAdmin"
import CreateLeadCompo from "./pages/academy/CreateLeadCompo"
import AdminTeacherPage from "./pages/academy/AdminTeacherPage"
import SingleTeacherPage from "./pages/agency/SingleTeacherPage"
import CreateTeacherPage from "./pages/academy/CreateTeacherPage"
import SubjectsPage from "./pages/academy/SubjectsPage"
import ChapterPages from "./pages/academy/ChapterPages"
import StudentsPageadmin from "./pages/academy/StudentsPageadmin"
import AdminCreateLeads from "./pages/admin/AdminCreateLeads"
import AdminFollowUp from "./pages/admin/AdminFollowUp"
import GetAllStudents from "./pages/academy/GetAllStudents"
import ReviewPage from "./pages/admin/ReviewPage"
import UserReviewPage from "./pages/admin/UserReviewPage"
import FormPageUser from "./pages/FormPage/FormPageUser"
import PackageForm from "./pages/FormPage/PackageForm"
import LeadRate from "./pages/FormPage/LeadRate"
import EditFormAdmin from "./pages/FormPage/EditFormAdmin"
import RegisterUserPage from "./pages/track/RegisterUserPage"
import SuperAdminsPage from "./pages/track/SuperAdminsPage"
import RechagePage from "./pages/track/RechagePage"
import Todo from "./pages/admin/Todo"
import AllForms from "./pages/FormPage/AllForms"
import QrPage from "./pages/FormPage/QrPage"
function App(): React.JSX.Element {

  return (
    <>
    <ToastContainer
position="top-center"
autoClose={2000}
hideProgressBar
newestOnTop={false}
closeOnClick
rtl={false}
pauseOnFocusLoss
draggable
pauseOnHover
theme="light"
transition={Slide}
/>
<Provider store={store}>

   <HashRouter>

<Routes>
 <Route path="/meet/:roomid" element={<Meetingpage />} />
 <Route path="/login" element={<Loginpage />} />
 <Route path="/loginclient" element={<LoginPageClient />} />

 


 <Route path="/" element={<HomePage />} />
   <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminHomePage />} />


   <Route path="academy" >
  <Route path="admins"  element={<AdminGetPage />}/>
  <Route path="admins/create"  element={<CreateAdmin />}/>
<Route  path="admins/:id" element={<EditAdmin />} />
 <Route  path="leads" element={<AcademyLeads />} />
 <Route  path="create" element={<CreateLeadCompo />} />
<Route  path="leads/:id" element={<AcademyLeadfullPage />} />

  <Route path="teachers"  element={<AdminTeacherPage />}/>
  <Route path="teachers/create"  element={<CreateTeacherPage />}/>
  <Route path="teachers/:id"  element={<SingleTeacherPage />}/>


  <Route path="subjects"  element={<SubjectsPage />}/>
  <Route path="modules"  element={<ChapterPages />}/>
  <Route path="students"  element={<StudentsPageadmin />}/>
  <Route path="students/:id"  element={<GetAllStudents />}/>
    </Route>



     <Route path="message" element={<MessagePage />} >
   
    <Route index  element={<DefaultMessage />} />
    <Route path=":chatid" element={<MessageCompo />}  />



       </Route>

   <Route path="on-Board" element={<OnBoardpage />} />
   <Route path="on-Board/:id" element={<OnBoardFullPage />} />

    <Route path="settings" element={<SettingPage />} />
        {/* <Route path="student" element={<StudentPage />} />*/}
        




        <Route path="employee" element={<EmployPage />} /> 
    
     <Route path="agency"  >
     <Route index element={<AgencyPage />} />
     <Route path="all-leads" element={<AllLeadsPage />} />
     <Route path="createlead" element={<AdminCreateLeads />} />
     <Route path="lead/:leadid" element={<AdminLeadPage />} />
     <Route path="follow-up" element={<AdminFollowUp />} />
        </Route> 

    <Route path="review"  >
         <Route  index  element={<ReviewPage />} />
         <Route  path="user"  element={<UserReviewPage />} />


    </Route>

        <Route path="forms"  >
         <Route  index  element={<FormPageUser />} />
         <Route  path="packages"  element={<PackageForm />} />
         <Route  path="edit/:id"  element={<EditFormAdmin />} />
         <Route  path="all/:id"  element={<AllForms />} />
         <Route  path="lead-rate"  element={<LeadRate />} />
         <Route  path="whatsaap_qr"  element={<QrPage />} />


    </Route>

 <Route path="track"  >
  
<Route  path="register"  element={<RegisterUserPage />} />
<Route  path="super_admins"  element={<SuperAdminsPage />} />
<Route  path="recharge_user"  element={<RechagePage />} />


 </Route>

      <Route path="clients" element={<CreaetClients />}  />                                                     
      <Route path="todo" element={<Todo />}  />                                                     
  

      </Route>



<Route path="/emp" element={<EmpLayout />}>
<Route path="settings" element={<SettingPage />} />


<Route   path="insta/create"  element={<CreateIntaPage />}   />
<Route   path="insta/all"  element={<AllInstaAcc />}   />
<Route   path="insta/page/:id" element={<InstaPage />}    >
<Route  index  element={<PostPAge />}  />
<Route  path="messages"   element={<Messages />}   />



<Route   path="post/create"   element={<CreateInstaPost />}   />
{/* <Route   path="post/get/:postid" element={<InstaPostPage />}     /> */}



</Route>
   <Route path="message" element={<MessagePage />} >
<Route index  element={<DefaultMessage />} />
<Route path=":chatid" element={<MessageCompo />}  />


      </Route>

        {/* <Route index element={<AdminHomePage />} /> */}
        {/* <Route path="student" element={<StudentPage />} />*/}
        
        {/* <Route path="employee" element={<EmployPage />} />  */}
      </Route>




<Route path="/agency" element={<AgencyLAyout />}>
        <Route index element={<AgencyHomePage />} />
        {/* <Route path="student" element={<StudentPage />} />*/}
      <Route path="on-Board" element={<OnBoardPageAgency />} />
      <Route path="on-Board/:id" element={<OnBoardFullPageAgency />} />
      <Route path="create-leads" element={<CreateLeads />} /> 
      {/* <Route path="all-leads" element={<AllLeads />} /> */}
      <Route path="follow-up" element={<FollowUp />} />
      <Route path="tasks" element={<TaskPage />} />
      <Route path="my-leads" element={<MyLeads />} />
      <Route path="lead/:leadid" element={<LeadPage />} />
      <Route path="settings" element={<SettingPage />} />
      <Route path="createmeet"  element={<Createmeet />}  />

      
      <Route path="message" element={<MessagePage />} >
      <Route index  element={<DefaultMessage />} />
      <Route path=":chatid" element={<MessageCompo />}  />

      </Route>
      

      </Route>


<Route path="/ai"  element={<AiLayout />} >
 <Route index element={<AiHomePage />} />

<Route path="text-image" element={<Imagegeneration />} />
<Route path="chat" element={<Chatgeneration />} />





</Route>



<Route path="/client" element={<ClientLayout />} >
<Route  index element={<ClientHomePage />}/>
<Route  path="leads-requi"  element={<LeadRequClientPage />}/>
<Route  path="create-leads"  element={<CreateLeadsPage />}/>
<Route  path="my-leads"  element={<ClientLeadPage />}/>
<Route  path="my-leads/:id"  element={<ClientSingleLead />}/>
<Route  path="users" element={<ClientUser />} />

</Route>


<Route path="/sub-client" element={<SubClientLayout />} >
<Route  index element={<SubClientHomePage />}/>
<Route  path="create-leads"  element={<SubCreateLeadsPage />}/>
<Route  path="my-leads"  element={<SubClientLeadPage />}/>
<Route  path="my-leads/:id"  element={<SubClientSingleLead />}/>
{/* <Route  path="leads-requi"  element={<LeadRequClientPage />}/>

<Route  path="my-leads"  element={<ClientLeadPage />}/>
<Route  path="my-leads/:id"  element={<ClientSingleLead />}/>
<Route  path="users" element={<ClientUser />} /> */}

</Route>


</Routes>
   </HashRouter>
   </Provider>
    </>
  )
}

export default App
