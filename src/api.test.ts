import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_URL = 'https://0ec90b57d6e95fcbda19832f.supabase.co/functions/v1/comments-api';
let testTaskId: string;
let testCommentId: string;

describe('Comments API', () => {
  beforeAll(async () => {
    const supabaseUrl = 'https://0ec90b57d6e95fcbda19832f.supabase.co';
    const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw';

    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, anonKey);

    const { data: taskData, error: taskError } = await supabase
      .from('tasks')
      .insert([{ title: 'Test Task', description: 'Test Description' }])
      .select()
      .single();

    if (taskError) throw taskError;
    testTaskId = taskData.id;
  });

  afterAll(async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseUrl = 'https://0ec90b57d6e95fcbda19832f.supabase.co';
    const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw';
    const supabase = createClient(supabaseUrl, anonKey);

    if (testTaskId) {
      await supabase.from('tasks').delete().eq('id', testTaskId);
    }
  });

  it('should create a new comment', async () => {
    const response = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task_id: testTaskId,
        content: 'This is a test comment',
      }),
    });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.id).toBeDefined();
    expect(data.content).toBe('This is a test comment');
    expect(data.task_id).toBe(testTaskId);
    testCommentId = data.id;
  });

  it('should retrieve all comments', async () => {
    const response = await fetch(`${API_URL}/comments`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('should retrieve comments by task ID', async () => {
    const response = await fetch(`${API_URL}/task/${testTaskId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.some(c => c.task_id === testTaskId)).toBe(true);
  });

  it('should retrieve a specific comment by ID', async () => {
    const response = await fetch(`${API_URL}/comments/${testCommentId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.id).toBe(testCommentId);
    expect(data.content).toBe('This is a test comment');
  });

  it('should update a comment', async () => {
    const response = await fetch(`${API_URL}/comments/${testCommentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: 'Updated test comment',
      }),
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.id).toBe(testCommentId);
    expect(data.content).toBe('Updated test comment');
  });

  it('should delete a comment', async () => {
    const response = await fetch(`${API_URL}/comments/${testCommentId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
  });

  it('should return 400 when creating comment without required fields', async () => {
    const response = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'Missing task_id' }),
    });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('should return 404 for non-existent comment', async () => {
    const response = await fetch(`${API_URL}/comments/non-existent-id`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    expect(response.status).toBe(404);
  });
});
