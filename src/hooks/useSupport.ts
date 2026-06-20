import { useState, useEffect } from 'react'
import type { SupportRequest, SupportComment, SupportStatus } from '../types/support'

const REQUESTS_STORAGE_KEY = 'vidhyardhi_support_requests'
const COMMENTS_STORAGE_KEY = 'vidhyardhi_support_comments'

export function useSupport() {
  const [requests, setRequests] = useState<SupportRequest[]>([])
  const [comments, setComments] = useState<SupportComment[]>([])

  // Load initial data
  useEffect(() => {
    const savedRequests = localStorage.getItem(REQUESTS_STORAGE_KEY)
    const savedComments = localStorage.getItem(COMMENTS_STORAGE_KEY)

    if (savedRequests) {
      setRequests(JSON.parse(savedRequests))
    }
    if (savedComments) {
      setComments(JSON.parse(savedComments))
    }
  }, [])

  // Save changes to localStorage whenever they update
  useEffect(() => {
    localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requests))
  }, [requests])

  useEffect(() => {
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments))
  }, [comments])

  // Create a new support request
  const createRequest = (requestData: Omit<SupportRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'assignedTo'>) => {
    const newRequest: SupportRequest = {
      ...requestData,
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Open',
      assignedTo: 'Admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    setRequests(prev => [newRequest, ...prev])
    return newRequest
  }

  // Update request status
  const updateRequestStatus = (id: string, newStatus: SupportStatus) => {
    setRequests(prev => prev.map(req => 
      req.id === id 
        ? { ...req, status: newStatus, updatedAt: new Date().toISOString() } 
        : req
    ))
  }

  // Add a comment to a thread
  const addComment = (requestId: string, text: string, sender: 'Parent' | 'Teacher' | 'Admin', senderName: string) => {
    const newComment: SupportComment = {
      id: `COM-${Date.now()}`,
      requestId,
      sender,
      senderName,
      text,
      timestamp: new Date().toISOString()
    }

    setComments(prev => [...prev, newComment])
    
    // Auto-update request 'updatedAt' timestamp
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, updatedAt: new Date().toISOString() } 
        : req
    ))

    return newComment
  }

  const getCommentsForRequest = (requestId: string) => {
    return comments.filter(c => c.requestId === requestId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }

  return {
    requests,
    createRequest,
    updateRequestStatus,
    addComment,
    getCommentsForRequest
  }
}
