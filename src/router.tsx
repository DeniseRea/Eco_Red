// Todas las rutas del MVP (docs/PLAN.md, sección 7). Cambios aquí: PR aparte y avisando.
import { createBrowserRouter } from 'react-router'
import CitizenLayout from './features/citizen/CitizenLayout'
import AlertScreen from './features/citizen/pages/AlertScreen'
import Brigade from './features/citizen/pages/Brigade'
import CitizenHome from './features/citizen/pages/CitizenHome'
import Landing from './features/citizen/pages/Landing'
import MyReports from './features/citizen/pages/MyReports'
import NewReport from './features/citizen/pages/NewReport'
import Register from './features/citizen/pages/Register'
import ConsoleLayout from './features/console/ConsoleLayout'
import AlertPanel from './features/console/pages/AlertPanel'
import Alerts from './features/console/pages/Alerts'
import Login from './features/console/pages/Login'
import Monitor from './features/console/pages/Monitor'
import ReportDetail from './features/console/pages/ReportDetail'

export const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  {
    path: '/app',
    element: <CitizenLayout />,
    children: [
      { index: true, element: <CitizenHome /> },
      { path: 'registro', element: <Register /> },
      { path: 'reportar', element: <NewReport /> },
      { path: 'reportes', element: <MyReports /> },
      { path: 'alerta/:id', element: <AlertScreen /> },
      { path: 'brigada', element: <Brigade /> },
    ],
  },
  { path: '/consola/login', element: <Login /> },
  {
    path: '/consola',
    element: <ConsoleLayout />,
    children: [
      { index: true, element: <Monitor /> },
      { path: 'reportes/:id', element: <ReportDetail /> },
      { path: 'alertas', element: <Alerts /> },
      { path: 'alertas/:id', element: <AlertPanel /> },
    ],
  },
])
