import { createHashRouter, Navigate } from 'react-router';
import { App } from './App';
import { HomePage } from './pages/Home';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import ExecutionPage from './pages/Execution';

export const router = createHashRouter([
  {
    path: '/',
    Component: App,
    children: [
      { index: true, Component: LandingPage },
      { path: 'login', Component: LoginPage },
      { path: 'home', Component: HomePage },
      { path: 'execution/:id', Component: ExecutionPage },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
