import React, { useState, useEffect, useRef } from "react";

const servicesList = [
  { id: 1, name: "Dry Cleaning", price: 20, wait: 2, byPiece: true },
  { id: 2, name: "Deep Wash", price: 15, wait: 3 },
  { id: 3, name: "Express Wash", price: 25, wait: 3 },
  { id: 4, name: "Perm Press", price: 20, wait: 2 },
  { id: 5, name: "Delicate", price: 20, wait: 2 },
  { id: 6, name: "Bedding", price: 15, wait: 2 },
  { id: 7, name: "Sanitizing", price: 15, wait: 2 },
];

const timeslots = [
  "6:00 AM", "8:00 AM", "10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM", "6:00 PM", "8:00 PM"
];

export default function App() {
  const [step, setStep] = useState(0);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [serviceLoads, setServiceLoads] = useState({});
  const [statusIndex, setStatusIndex] = useState(0);
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem('luxLaundryUsers');
    return savedUsers ? JSON.parse(savedUsers) : [];
  });
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const trackingInterval = useRef(null);
  const stages = ["Scheduled", "Picked Up", "Washing", "Returning", "Delivered"];

  useEffect(() => {
    localStorage.setItem('luxLaundryUsers', JSON.stringify(users));
  }, [users]);

  const handleServiceToggle = (service) => {
    setSelectedServices(prev => {
      const exists = prev.find(s => s.id === service.id);
      if (exists) {
        const newList = prev.filter(s => s.id !== service.id);
        const updatedLoads = { ...serviceLoads };
        delete updatedLoads[service.id];
        setServiceLoads(updatedLoads);
        return newList;
      } else {
        const newList = [...prev, service];
        if (!service.byPiece) {
          setServiceLoads(prev => ({ ...prev, [service.id]: 1 }));
        }
        return newList;
      }
    });
  };

  const handleLoadChange = (serviceId, value) => {
    let val = parseInt(value) || 1;
    if (val < 1) val = 1;
    if (val > 10) val = 10;
    setServiceLoads(prev => ({ ...prev, [serviceId]: val }));
    setSelectedServices(prev => {
      if (!prev.find(s => s.id === serviceId)) {
        const service = servicesList.find(s => s.id === serviceId);
        return [...prev, service];
      }
      return prev;
    });
  };

  useEffect(() => {
    if (step === 5) {
      setStatusIndex(0);
      if (trackingInterval.current) clearInterval(trackingInterval.current);
      let i = 0;
      trackingInterval.current = setInterval(() => {
        setStatusIndex(i);
        i++;
        if (i >= stages.length) clearInterval(trackingInterval.current);
      }, 2000);
    } else {
      if (trackingInterval.current) clearInterval(trackingInterval.current);
    }
    return () => { if (trackingInterval.current) clearInterval(trackingInterval.current); };
  }, [step]);

  const totalPrice = selectedServices.reduce((sum, service) => {
    const loads = service.byPiece ? 1 : serviceLoads[service.id] || 1;
    return sum + service.price * loads;
  }, 0);

  const totalWait = selectedServices.reduce((sum, service) => sum + service.wait, 0);

  const handleAuth = () => {
    setError("");
    if (!email || !password || (!isLogin && !phone)) {
      setError("All fields are required.");
      return;
    }
    if (isLogin) {
      const user = users.find(u => u.email === email);
      if (user) {
        if (user.password === password) {
          setStep(4);
        } else {
          setError("Invalid password.");
        }
      } else {
        setError("Email not found. Please sign up.");
      }
    } else {
      const userExists = users.find(u => u.email === email);
      if (userExists) {
        setError("Email already registered.");
      } else {
        setUsers([...users, { email, password, phone }]);
        setStep(4);
      }
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '600px', margin: '0 auto', background: '#f5f5f5', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      {step === 0 && (
        <div onClick={() => setStep(1)} style={{ textAlign: 'center', cursor: 'pointer' }}>
          <h1 style={{ fontSize: '48px', color: '#333' }}>Lux Laundry</h1>
          <p style={{ marginTop: '20px', fontSize: '18px', color: '#666' }}>Click anywhere to start</p>
        </div>
      )}

      {step === 1 && (
        <div style={{ width: '100%' }}>
          <h2 style={{ marginBottom: '10px', color: '#555' }}>Enter Address</h2>
          <input type="text" placeholder="Enter your address" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '15px' }} />

          <h2 style={{ marginBottom: '10px', color: '#555' }}>Select Services</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {servicesList.map((service) => {
              const isSelected = selectedServices.find((s) => s.id === service.id);
              return (
                <div key={service.id} style={{ flex: '1 0 45%', padding: '10px', borderRadius: '12px', background: isSelected ? '#4CAF50' : '#e0e0e0', color: isSelected ? '#fff' : '#333', cursor: 'pointer', textAlign: 'center' }}>
                  <div onClick={() => handleServiceToggle(service)}>
                    <p style={{ fontWeight: 'bold' }}>{service.name}</p>
                    <p>${service.price}</p>
                    <p>{service.wait} hours</p>
                  </div>
                  {isSelected && !service.byPiece && (
                    <input type="number" min="1" max="10" value={serviceLoads[service.id] || 1} onChange={(e) => handleLoadChange(service.id, e.target.value)} style={{ width: '60px', marginTop: '5px', padding: '5px', borderRadius: '6px', border: '1px solid #ccc' }} />
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
            <button onClick={() => setStep(2)} style={{ padding: '10px 20px', borderRadius: '12px', background: '#4CAF50', color: '#fff', border: 'none', cursor: 'pointer' }}>Login / Sign Up</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div style={{ width: '100%', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <button onClick={() => setIsLogin(true)} style={{ flex: 1, marginRight: '5px', padding: '10px', borderRadius: '8px', background: isLogin ? '#4CAF50' : '#e0e0e0', color: isLogin ? '#fff' : '#333', border: 'none', cursor: 'pointer' }}>Login</button>
            <button onClick={() => setIsLogin(false)} style={{ flex: 1, marginLeft: '5px', padding: '10px', borderRadius: '8px', background: !isLogin ? '#4CAF50' : '#e0e0e0', color: !isLogin ? '#fff' : '#333', border: 'none', cursor: 'pointer' }}>Sign Up</button>
          </div>
          {!isLogin && (
            <input type="text" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '10px' }} />
          )}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '10px' }} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '10px' }} />
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
            <button onClick={handleAuth} style={{ padding: '10px 20px', borderRadius: '12px', background: '#4CAF50', color: '#fff', border: 'none', cursor: 'pointer', flex: 1, marginRight: '5px' }}>{isLogin ? "Login" : "Sign Up"}</button>
            {!isLogin && <button onClick={() => setStep(4)} style={{ padding: '10px 20px', borderRadius: '12px', background: '#2196F3', color: '#fff', border: 'none', cursor: 'pointer', flex: 1, marginLeft: '5px' }}>Next</button>}
          </div>
        </div>
      )}

      {step === 4 && (
        <div style={{ width: '100%', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
          <h2 style={{ color: '#555', marginBottom: '15px' }}>Confirm Your Order</h2>
          <p>Address: {address}</p>
          <p>Services: {selectedServices.map(s => s.name).join(', ')}</p>
          <p>Total Price: ${totalPrice}</p>
          <p>Estimated Wait Time: {totalWait} hours</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px' }}>
            <button onClick={() => setStep(2)} style={{ padding: '10px 20px', borderRadius: '12px', background: '#4CAF50', color: '#fff', border: 'none', cursor: 'pointer' }}>Login / Sign Up</button>
            <button onClick={() => setStep(5)} style={{ padding: '10px 20px', borderRadius: '12px', background: '#2196F3', color: '#fff', border: 'none', cursor: 'pointer' }}>Next</button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div style={{ width: '100%', padding: '20px', borderRadius: '12px', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
          <h2 style={{ color: '#555', marginBottom: '15px' }}>Order Status</h2>
          <div style={{ height: '20px', width: '100%', background: '#e0e0e0', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' }}>
            <div style={{ height: '100%', width: `${((statusIndex + 1) / stages.length) * 100}%`, background: 'green', transition: 'width 0.5s' }}></div>
          </div>
          <p>{stages[statusIndex]}</p>
        </div>
      )}
    </div>
  );
}
