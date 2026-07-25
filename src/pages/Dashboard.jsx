import React, { useState } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminSidebar from '../components/AdminSidebar';
import Overview from './Dashboard/Overview';
import ProfileMgmt from './Dashboard/ProfileMgmt';
import ContentMgmt from './Dashboard/ContentMgmt';
import DocumentMgmt from './Dashboard/DocumentMgmt';
import ActivityLogs from './Dashboard/ActivityLogs';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview setActiveTab={setActiveTab} />;
      case 'profile':
        return <ProfileMgmt />;
      case 'content':
        return <ContentMgmt />;
      case 'documents':
        return <DocumentMgmt />;
      case 'logs':
        return <ActivityLogs />;
      default:
        return <Overview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-zinc-950 flex flex-col lg:flex-row dark:bg-zinc-950 light:bg-zinc-50 transition-colors duration-300">
        
        {/* Admin Navigation Sidebar */}
        <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Admin Page Main View Area */}
        <main className="flex-1 p-6 md:p-10 lg:h-screen lg:overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {renderActiveTab()}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
