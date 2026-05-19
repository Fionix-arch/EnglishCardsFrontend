import { useState, useEffect } from 'react';

interface Card {
   id: number;
   source_text: string;
   target_text: string;
   description?: string | null;
   catalog_id: number;
}

interface CardsWorkspaceProps {
   catalogId: number;
   catalogName: string;
   onBack: () => void;
}

export function CardsWorkspace({ catalogId, catalogName, onBack }: CardsWorkspaceProps) {
   const [cards, setCards] = useState<Card[]>([]);
   const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
   const [activeMenuCardId, setActiveMenuCardId] = useState<number | null>(null);

   const [sourceText, setSourceText] = useState('');
   const [targetText, setTargetText] = useState('');
   const [description, setDescription] = useState('');
   const [editingCardId, setEditingCardId] = useState<number | null>(null);
   const [isEditMode, setIsEditMode] = useState<boolean>(false);

   const resetForm = () => {
      setSourceText('');
      setTargetText('');
      setDescription('');
      setEditingCardId(null);
      setIsEditMode(false);
      setIsModalOpen(false);
   };

   const startEditCard = (card: Card, e: React.MouseEvent) => {
      e.stopPropagation();
      setEditingCardId(card.id);
      setSourceText(card.source_text);
      setTargetText(card.target_text);
      setDescription(card.description || '');
      setIsEditMode(true);
      setIsModalOpen(true);
      setActiveMenuCardId(null);
   };
   const fetchCards = async () => {
      try {
         const response = await fetch(`http://localhost:8000/cards/?catalog_id=${catalogId}`);
         if (response.ok) {
            const data = await response.json();
            setCards(data);
         }
      } catch (error) {
         console.error('Ошибка при загрузке карточек:', error);
      }
   };

   useEffect(() => {
      fetchCards();
   }, [catalogId]);

   useEffect(() => {
      const handleClose = () => setActiveMenuCardId(null);
      window.addEventListener('click', handleClose);
      return () => window.removeEventListener('click', handleClose);
   }, []);

   const handleSaveCard = async (e: React.SubmitEvent) => {
      e.preventDefault();
      
      const url = isEditMode 
         ? 'http://localhost:8000/cards/change-card' 
         : 'http://localhost:8000/cards/add-card';

      const bodyData = isEditMode
         ? { id: editingCardId, source_text: sourceText, target_text: targetText, description: description || null }
         : { source_text: sourceText, target_text: targetText, description: description || null, catalog_id: catalogId };

      try {
         const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyData)
         });

         if (response.ok) {
            await fetchCards();
            resetForm();
         } else {

            alert('Ошибка при сохранении карточки на сервере');
         }
      } catch (error) {
         console.error('Ошибка сети:', error);
      }
   };

   const handleDeleteCard = async (cardId: number, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!window.confirm('Удалить эту карточку?')) return;

      try {
         const response = await fetch('http://localhost:8000/cards/delete-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: cardId })
         });

         if (response.ok) {
            await fetchCards();
         }
      } catch (error) {
         console.error('Ошибка удаления карточки:', error);
      }
   };

   return (
      <div>
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button onClick={onBack} style={{ padding: '8px 16px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
               ⬅ Назад к каталогам
            </button>
            <button onClick={() => setIsModalOpen(true)} style={{ backgroundColor: '#2ecc71', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
               ➕ Добавить карточку
            </button>
         </div>

         {cards.length === 0 ? (
            <div style={{ textAlign: 'center', backgroundColor: 'white', padding: '40px', borderRadius: '8px', border: '2px dashed #ccc' }}>
               <p style={{ color: '#7f8c8d' }}>В каталоге «{catalogName}» пока нет карточек.</p>
            </div>
         ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
               {cards.map((card) => (
                  <div 
                     key={card.id}
                     style={{
                        backgroundColor: 'white', padding: '20px', borderRadius: '8px',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0',
                        position: 'relative', minHeight: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'center'
                     }}
                  >
                     <div 
                        onClick={(e) => { e.stopPropagation(); setActiveMenuCardId(activeMenuCardId === card.id ? null : card.id); }}
                        style={{ position: 'absolute', top: '8px', right: '12px', fontSize: '20px', color: '#95a5a6', cursor: 'pointer', userSelect: 'none' }}
                     >
                        ⋮
                     </div>

                           {activeMenuCardId === card.id && (
   <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', top: '32px', right: '10px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 10, minWidth: '110px' }}>
      
      <button onClick={(e) => startEditCard(card, e)} style={{ width: '100%', padding: '8px 12px', backgroundColor: 'transparent', color: '#2c3e50', border: 'none', textAlign: 'left', cursor: 'pointer', fontWeight: 'bold', borderBottom: '1px solid #eee' }}>
         ✏ Изменить
      </button>

      <button onClick={(e) => handleDeleteCard(card.id, e)} style={{ width: '100%', padding: '8px 12px', backgroundColor: 'transparent', color: '#e74c3c', border: 'none', textAlign: 'left', cursor: 'pointer', fontWeight: 'bold' }}>
         🗑 Удалить
      </button>
   </div>
)}

                     <div style={{ fontWeight: 'bold', fontSize: '18px', color: '#2c3e50', marginBottom: '5px' }}>{card.source_text}</div>
                     <div style={{ color: '#2ecc71', fontWeight: '600' }}>{card.target_text}</div>
                     {card.description && <div style={{ color: '#7f8c8d', fontSize: '12px', marginTop: '8px', fontStyle: 'italic' }}>{card.description}</div>}
                  </div>
               ))}
            </div>
         )}

         {isModalOpen && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
               <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '90%', maxWidth: '400px' }}>
               <h3 style={{ marginTop: 0, marginBottom: '15px' }}>
   {isEditMode ? 'Редактировать карточку' : 'Новая карточка'}
</h3>

<form onSubmit={handleSaveCard}>
   <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
         Оригинал:
      </label>
      <input 
         type="text" 
         value={sourceText} 
         onChange={(e) => setSourceText(e.target.value)} 
         required 
         style={{ width: '100%', padding: '8px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }} 
      />
   </div>

   <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
         Перевод:
      </label>
      <input 
         type="text" 
         value={targetText} 
         onChange={(e) => setTargetText(e.target.value)} 
         required 
         style={{ width: '100%', padding: '8px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }} 
      />
   </div>

   <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>
         Описание:
      </label>
      <textarea 
         value={description} 
         onChange={(e) => setDescription(e.target.value)} 
         style={{ width: '100%', padding: '8px', boxSizing: 'border-box', height: '60px', resize: 'none', borderRadius: '4px', border: '1px solid #ccc' }} 
      />
   </div>

   <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
      <button 
         type="button" 
         onClick={resetForm} 
         style={{ padding: '8px 16px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
      >
         Отмена
      </button>
      <button 
         type="submit" 
         style={{ padding: '8px 16px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
      >
         {isEditMode ? 'Сохранить' : 'Создать'}
      </button>
   </div>
</form>
               </div>
            </div>
         )}
      </div>
   );
}
