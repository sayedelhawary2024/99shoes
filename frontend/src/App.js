// src/App.js
import React from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminBranches from './components/AdminBranches';
import AdminMerchants from './components/AdminMerchants'; // أضف هذا الإمبورت
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import UserProtectedRoute from './components/UserProtectedRoute';

function App() {
  return (
    <Router>
      <Switch>
        <Route exact path="/login" component={Login} />
        <Route exact path="/signup" component={Signup} />
        <UserProtectedRoute exact path="/dashboard" component={Dashboard} />
        <ProtectedRoute exact path="/admin/branches" component={AdminBranches} />
        <ProtectedRoute exact path="/admin/merchants" component={AdminMerchants} /> {/* الروت الجديد */}
        <UserProtectedRoute exact path="/" component={Dashboard} />
        <Route component={Login} />
      </Switch>
    </Router>
  );
}

export default App;
