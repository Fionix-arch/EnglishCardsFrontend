import { useState, useEffect } from 'react';
import { CardsWorkspace } from './CardsWorkspace';

interface Catalog {
   id: number;
   user_id: number;
   name: string;
}

interface CatalogsDashboardProps {
   currentUserId: string | null;
   setSelectedCatalog: (catalog: Catalog | null) => void;
   selectedCatalog: Catalog | null;
}

export function CatalogsDashboard({ currentUserId, selectedCatalog, setSelectedCatalog }: CatalogsDashboardProps) {
   const [catalogs, setCatalogs] = useState<Catalog[]>([]); // Список каталогов
   const [isModalOpen, setIsModalOpen] = useState<boolean>(false); // Открыто ли модальное окно
   const [newCatalogName, setNewCatalogName] = useState<string>(''); // Поле ввода имени каталога
   const [activeMenuCatalogId, setActiveMenuCatalogId] = useState<number | null>(null);

   const fetchCatalogs = async () => {
      if (!currentUserId) return;
      try {
         const response = await fetch(`http://localhost:8000/catalogs?user_id=${currentUserId}`);
         if (response.ok) {
            const data = await response.json();
            setCatalogs(data);
         }
      } catch (error) {
         console.error('Не удалось загрузить каталоги:', error);
      }
   };

   useEffect(() => {
      fetchCatalogs();
   }, [currentUserId]);
   useEffect(() => {
      const handleGlobalClick = () => setActiveMenuCatalogId(null);
      window.addEventListener('click', handleGlobalClick);
      return () => window.removeEventListener('click', handleGlobalClick);
   }, []);

   const handleCreateCatalog = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCatalogName.trim() || !currentUserId) return;

      const ADD_CATALOG_URL = 'http://localhost:8000/catalogs/add-catalog'; 

      try {
         const response = await fetch(ADD_CATALOG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               user_id: Number(currentUserId),
               name: newCatalogName
            })
         });

         if (response.ok) {
            await fetchCatalogs(); 
            setNewCatalogName('');
            setIsModalOpen(false);
         } else {
            alert('Ошибка при создании каталога на сервере');
         }
      } catch (error) {
         console.error('Ошибка сети:', error);
         alert('Не удалось связаться с сервером при создании каталога');
      }
   };
   const handleDeleteCatalog = async (catalogId: number, e: React.MouseEvent) => {
      e.stopPropagation(); 
      

      const DELETE_CATALOG_URL = 'http://localhost:8000/catalogs/delete-catalog'; 

      try {
         const response = await fetch(DELETE_CATALOG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: catalogId }) 
         });

         if (response.ok) {
            await fetchCatalogs(); 
            setActiveMenuCatalogId(null); 
         } else {
            alert('Ошибка при удалении каталога на сервере');
         }
      } catch (error) {
         console.error('Ошибка сети при удалении:', error);
      }
   };
   if (selectedCatalog) {
      return (
         <CardsWorkspace 
            catalogId={selectedCatalog.id}
            catalogName={selectedCatalog.name}
            onBack={() => setSelectedCatalog(null)}
         />
      );
   }

   return (
      <div>
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, color: '#2c3e50' }}>Мои каталоги</h2>
            <button 
               onClick={() => setIsModalOpen(true)}
               style={{
                  backgroundColor: '#2ecc71',
                  color: 'white',
                  border: 'none',
                  padding: '10px 18px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
               }}
            >
               ➕ Создать новые карточки
            </button>
         </div>

         {catalogs.length === 0 ? (
            <div style={{ textAlign: 'center', backgroundColor: 'white', padding: '40px', borderRadius: '8px', border: '2px dashed #ccc' }}>
               <p style={{ color: '#7f8c8d', fontSize: '16px' }}>У вас пока нет ни одного каталога.</p>
               <p style={{ color: '#95a5a6', fontSize: '14px' }}>Нажмите на кнопку выше, чтобы создать свое первое пространство карточек!</p>
            </div>
         ) : (
            <div style={{
               display: 'grid',
               gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
               gap: '20px',
               marginTop: '10px'
            }}>
               {catalogs.map((catalog) => (
                  <div 
                     key={catalog.id}
                     onClick={() => setSelectedCatalog(catalog)}
                     style={{
                        backgroundColor: 'white',
                        padding: '25px 15px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                        border: '1px solid #e2e8f0',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        fontWeight: '600',
                        color: '#2c3e50',
                        position: 'relative'
                     }}
                     onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
                     }}
                     onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 5px rgba(0,0,0,0.05)';
                     }}
                  >
                  <div 
   onClick={(e) => {
      e.stopPropagation(); 
      setActiveMenuCatalogId(activeMenuCatalogId === catalog.id ? null : catalog.id);
   }}
   style={{
      position: 'absolute',
      top: '8px',
      right: '12px',
      fontSize: '20px',
      color: '#95a5a6',
      cursor: 'pointer',
      padding: '0 5px',
      lineHeight: '1',
      userSelect: 'none'
   }}
>
   ⋮
</div>

{activeMenuCatalogId === catalog.id && (
   <div 
      onClick={(e) => e.stopPropagation()} 
      style={{
         position: 'absolute',
         top: '32px',
         right: '10px',
         backgroundColor: 'white',
         border: '1px solid #e2e8f0',
         borderRadius: '4px',
         boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
         zIndex: 10,
         minWidth: '120px',
         overflow: 'hidden'
      }}
   >
      <button
         onClick={(e) => handleDeleteCatalog(catalog.id, e)}
         style={{
            width: '100%',
            padding: '10px 12px',
            backgroundColor: 'transparent',
            color: '#e74c3c',
            border: 'none',
            textAlign: 'left',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
         }}
      >
         🗑 Удалить
      </button>
   </div>
)}
                     <div style={{ fontSize: '32px', marginBottom: '10px' }}>📁</div>
                     <div>{catalog.name}</div>
                  </div>
               ))}
            </div>
         )}

         {isModalOpen && (
            <div style={{
               position: 'fixed',
               top: 0, left: 0, right: 0, bottom: 0,
               backgroundColor: 'rgba(0,0,0,0.5)',
               display: 'flex',
               justifyContent: 'center',
               alignItems: 'center',
               zIndex: 1000
            }}>
               <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '90%', maxWidth: '400px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
                  <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>Создание нового каталога</h3>
                  
                  <form onSubmit={handleCreateCatalog}>
                     <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '14px', color: '#7f8c8d' }}>
                           Название каталога:
                        </label>
                        <input 
                           type="text" 
                           value={newCatalogName}
                           onChange={(e) => setNewCatalogName(e.target.value)}
                           placeholder="Например: Английские глаголы"
                           required
                           style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc', fontSize: '16px' }}
                        />
                     </div>

                     <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button 
                           type="button"
                           onClick={() => { setIsModalOpen(false); setNewCatalogName(''); }}
                           style={{ padding: '8px 16px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#4a5568' }}
                        >
                           Отмена
                        </button>
                        <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                           Подтвердить
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}
      </div>
   );
}
