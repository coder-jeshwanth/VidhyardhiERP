import React, { useState } from 'react'
import type { SupportRequest, SupportComment } from '../../types/support'
import { X, Send, User, Paperclip } from 'lucide-react'
import { useSupport } from '../../hooks/useSupport'

interface SupportConversationProps {
  request: SupportRequest
  onClose: () => void
}

export default function SupportConversation({ request, onClose }: SupportConversationProps) {
  const { getCommentsForRequest, addComment } = useSupport()
  const [inputText, setInputText] = useState('')

  const comments = getCommentsForRequest(request.id)

  const handleSend = () => {
    if (!inputText.trim()) return
    addComment(request.id, inputText.trim(), 'Parent', 'You')
    setInputText('')
  }

  return (
    <>
      <div className="support-overlay open" onClick={onClose}></div>
      <div className="support-drawer open">
        <div className="support-drawer-header">
          <div>
            <h2>{request.title}</h2>
            <p>ID: {request.id} • {request.status}</p>
          </div>
          <button className="support-close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="support-drawer-body chat-body">
          {/* Initial Request Bubble */}
          <div className="chat-bubble-wrapper parent">
            <span className="chat-sender-name">You</span>
            <div className="chat-bubble">{request.description}</div>
            <span className="chat-time">{new Date(request.createdAt).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
          </div>

          {/* Subsequent Comments */}
          {comments.map(comment => (
            <div key={comment.id} className={`chat-bubble-wrapper ${comment.sender === 'Parent' ? 'parent' : 'staff'}`}>
              <span className="chat-sender-name">{comment.senderName}</span>
              <div className="chat-bubble">{comment.text}</div>
              <span className="chat-time">{new Date(comment.timestamp).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
            </div>
          ))}
        </div>

        <div className="chat-footer">
          <button className="chat-attach-btn"><Paperclip size={20} /></button>
          <div className="chat-input-box">
            <input 
              type="text" 
              placeholder="Type your message..." 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
          </div>
          <button className="chat-send-btn" onClick={handleSend}><Send size={18} /></button>
        </div>
      </div>
    </>
  )
}
