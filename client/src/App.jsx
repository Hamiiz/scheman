import { useState } from 'react';
import AssistantFinder from './components/AssistantFinder';
import RoomChecker from './components/RoomChecker';
import ScheduleView from './components/ScheduleView';
import ClassScheduler from './components/ClassScheduler';
import DataManagement from './components/DataManagement';

function App() {
  const [activeTab, setActiveTab] = useState('schedule');
  const [scheduleRefreshTrigger, setScheduleRefreshTrigger] = useState(0);

  const handleScheduleAdded = () => {
    setScheduleRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-blue-900 tracking-tight">ScheduleMan</h1>
          <p className="mt-2 text-lg text-gray-600">Lab Assistant & Exam Room Manager</p>
        </header>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8 border-b border-gray-300">
           <button
            className={`px-6 py-3 font-medium text-lg focus:outline-none ${activeTab === 'schedule' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('schedule')}
          >
            Class Schedule
          </button>
           <button
            className={`px-6 py-3 font-medium text-lg focus:outline-none ${activeTab === 'exams' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('exams')}
          >
            Exams & Assistants
          </button>
           <button
            className={`px-6 py-3 font-medium text-lg focus:outline-none ${activeTab === 'data' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('data')}
          >
            Data Management
          </button>
        </div>

        <main className="space-y-10">
          {/* Tab 1: Class Schedule */}
          {activeTab === 'schedule' && (
            <div className="animate-fade-in">
                <section>
                    <ClassScheduler onScheduleAdded={handleScheduleAdded} />
                </section>
                <section>
                    <ScheduleView key={scheduleRefreshTrigger} />
                </section>
            </div>
          )}

          {/* Tab 2: Exams & Assistants */}
          {activeTab === 'exams' && (
            <div className="animate-fade-in space-y-8">
                 <section>
                    <AssistantFinder />
                </section>
                <section>
                    <RoomChecker />
                </section>
            </div>
          )}

          {/* Tab 3: Data Management */}
          {activeTab === 'data' && (
            <div className="animate-fade-in">
                <DataManagement />
            </div>
          )}
        </main>
        
        <footer className="mt-12 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} ScheduleMan. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

export default App;
