// 只有「興趣」頁的獨立入口：不 import App / resumeData，打包結果不含履歷資料
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HobbyPage } from './Hobby.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <main className="page page-wide">
      <header className="header">
        <div>
          <h1>興趣紀錄</h1>
          <p className="muted">路跑 · 登山 · 游泳 · 自由浮潛 · 旅行</p>
        </div>
      </header>
      <HobbyPage />
    </main>
  </React.StrictMode>,
)
