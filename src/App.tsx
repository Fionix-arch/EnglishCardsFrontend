import { useState } from 'react'
import './App.css'
import { RegisterForm, LoginForm } from './components/AuthForm'
import { CatalogsDashboard } from './components/CatalogsDashboard';

interface Catalog {
   id: number;
   user_id: number;
   name: string;
}

function App() {
   const [isLoggedIn, setIsLoggedIn] = useState<boolean>(
      localStorage.getItem('isAuth') === 'true'
   );
   
   const [screen, setScreen] = useState<'login' | 'register'>('register');

   const [activeTab, setActiveTab] = useState<'main' | 'profile'>('main');

   const [selectedCatalog, setSelectedCatalog] = useState<Catalog | null>(null);
   const currentUserId = localStorage.getItem('user_id');

   const handleLogout = () => {
      localStorage.removeItem('isAuth');
      localStorage.removeItem('name');
      localStorage.removeItem('user_id');
      setIsLoggedIn(false);
      setActiveTab('main');
   };

   if (isLoggedIn) {
      const storedName = localStorage.getItem('name');
      return (
         <div style={{ fontFamily: 'sans-serif', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            
            {/* ВЕРХНЯЯ ПАНЕЛЬ (NAVBAR) */}
            <header style={{
               display: 'flex',
               justifyContent: 'space-between',
               alignItems: 'center',
               padding: '10px 20px',
               backgroundColor: '#2c3e50',
               color: 'white',
               boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
            }}>
               <div 
                  onClick={() => { setActiveTab('profile'); setSelectedCatalog(null); }}
                  style={{ 
                     fontWeight: 'bold', 
                     cursor: 'pointer',
                     textDecoration: activeTab === 'profile' ? 'underline' : 'none',
                     fontSize: '18px'
                  }}
               >
                  👤 {storedName}
               </div>

               <button 
                  onClick={() => { setActiveTab('main'); setSelectedCatalog(null); }}
                  style={{
                     background: 'none',
                     border: 'none',
                     color: 'white',
                     cursor: 'pointer',
                     fontSize: '16px',
                     textDecoration: activeTab === 'main' ? 'underline' : 'none'
                  }}
               >
                  Главная
               </button>
            </header>

            {/* ДИНАМИЧЕСКАЯ ШАПКА ПОД НАВБАРОМ */}
            {selectedCatalog && activeTab === 'main' && (
               <div style={{
                  backgroundColor: '#34495e',
                  color: 'white',
                  padding: '12px 20px',
                  textAlign: 'center',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
               }}>
                  📂 Текущий каталог: <span style={{ color: '#3498db' }}>{selectedCatalog.name}</span>
               </div>
            )}

            {/* КОНТЕНТ СТРАНИЦЫ */}
            <main style={{ maxWidth: '800px', margin: '30px auto', padding: '20px' }}>
               
               {activeTab === 'main' ? (
                  /* ТЕПЕРЬ ТУТ ВЫЗЫВАЕТСЯ НАШ КОМПОНЕНТ КАТАЛОГОВ */
                  <CatalogsDashboard 
                     currentUserId={currentUserId}
                     selectedCatalog={selectedCatalog}
                     setSelectedCatalog={setSelectedCatalog}
                  />
               ) : (
                  /* --- СТРАНИЦА ПРОФИЛЯ ЮЗЕРА --- */
                  <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                     <h1 style={{ marginTop: 0 }}>Профиль пользователя</h1>
                     <div style={{ fontSize: '64px', margin: '20px 0' }}>👤</div>
                     <h2 style={{ color: '#2c3e50', marginBottom: '5px' }}>{storedName}</h2>
                     <p style={{ color: '#7f8c8d', fontSize: '14px' }}>ID пользователя: {currentUserId || 'Неизвестен'}</p>
                     
                     <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '30px 0' }} />

                     <button 
                        onClick={handleLogout} 
                        style={{ backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', width: '100%' }}
                     >
                        Выйти из аккаунта
                     </button>
                  </div>
               )}

            </main>
         </div>
      );
   }

   return (
      <>
         {screen === 'register' ? (
            <RegisterForm onSwitchToLogin={() => setScreen('login')} onSuccessAuth={() => setIsLoggedIn(true)}/>
         ) : (
            <LoginForm onSwitchToRegister={() => setScreen('register')} onSuccessAuth={() => setIsLoggedIn(true)}/>
         )}
      </>
   );
}

export default App
