import { useState } from 'react';

interface RegisterFields {
   name: string;
   email: string;
   password: string;
}
interface RegisterFormProps {
   onSwitchToLogin: () => void;
   onSuccessAuth: () => void;
}

export function RegisterForm({ onSwitchToLogin, onSuccessAuth }: RegisterFormProps) {
   const [formData, setFormData] = useState<RegisterFields>({
    name: '',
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
    
    const REGISTER_USER_ADDRESS = "http://localhost:8000/users/add-user";

    try {
       const resp = await fetch(REGISTER_USER_ADDRESS, {
          method: 'POST', 
          headers: {
             'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
       });

       const data = await resp.json();
       if(resp.ok)
       {
          console.log("succes")

          localStorage.setItem('isAuth', 'true');
          localStorage.setItem('user_id', data.user_id)
          localStorage.setItem('name', formData.name)

          onSuccessAuth();
       }

    } catch(error) {
      console.error("error: ", error);
      alert("not connect")
    } 
    
  };
  return (
    <main>
      <h2>Регистрация</h2>
      
      <form onSubmit={handleSubmit}>
        <div>
          <label>Имя:</label>
          <input 
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          />
        </div>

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

        <button type="submit">Создать аккаунт</button>
      </form>
      <div style={{ marginTop: '15px', textAlign: 'center' }}>
            <span>Уже есть аккаунт? </span>
            <button 
               type="button" 
               onClick={onSwitchToLogin}
               style={{ background: 'none', border: 'none', color: 'blue', textDecoration: 'underline', cursor: 'pointer' }}
            >
               Войти
            </button>
         </div>
    </main>
  );
}
