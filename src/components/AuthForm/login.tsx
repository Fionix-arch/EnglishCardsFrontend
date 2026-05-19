import { useState } from 'react';

interface LoginFields {
   email: string;
   password: string;
}
interface LoginFormProps {
   onSwitchToRegister: () => void;
   onSuccessAuth: () => void;
}

export function LoginForm({ onSwitchToRegister, onSuccessAuth }: LoginFormProps ) {
   const [formData, setFormData] = useState<LoginFields>({
      email: '',
      password: ''
   });

   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({
         ...prev,
         [name]: value
      }));
   };

   const handleSubmit = async (e: React.SubmitEvent) => {
      e.preventDefault();
      
      const LOGIN_URL = 'http://localhost:8000/users/login-user'; 

      try {
         const response = await fetch(LOGIN_URL, {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
         });

         const data = await response.json();

         if (response.ok) {
            console.log('Успешный вход!', data);

            localStorage.setItem('isAuth', 'true');
            localStorage.setItem('user_id', data.user_id)
            localStorage.setItem('name', data.name)
            onSuccessAuth()

         } else {
            alert("Ошибка входа: Неверный логин или пароль");
         }
      } catch (error) {
         console.error('Ошибка сети:', error);
         alert('Не удалось связаться с сервером.');
      }
   };

   return (
      <main style={{ maxWidth: '400px', margin: '50px auto' }}>
         <h2>Вход в аккаунт</h2>
         
         <form onSubmit={handleSubmit}>
            <div>
               <label>Email:</label>
               <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
               />
            </div>

            <div>
               <label>Пароль:</label>
               <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
               />
            </div>

            <button type="submit">Войти</button>
         </form>
         <div style={{ marginTop: '15px', textAlign: 'center' }}>
            <span>Еще нет аккаунта? </span>
            <button 
               type="button" 
               onClick={onSwitchToRegister}
               style={{ background: 'none', border: 'none', color: 'blue', textDecoration: 'underline', cursor: 'pointer' }}
            >
               Зарегистрироваться
            </button>
         </div>
      </main>
   );
}
