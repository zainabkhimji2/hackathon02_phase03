// Test file to verify SearchBar functionality
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SearchBar from '@/components/tasks/SearchBar';

describe('SearchBar Component', () => {
  const mockOnSearch = jest.fn();
  const defaultProps = {
    onSearch: mockOnSearch,
    placeholder: 'Test placeholder',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders with placeholder', () => {
    render(<SearchBar {...defaultProps} />);
    expect(screen.getByPlaceholderText('Test placeholder')).toBeInTheDocument();
  });

  it('updates search query when typing', () => {
    render(<SearchBar {...defaultProps} />);
    const input = screen.getByPlaceholderText('Test placeholder');

    fireEvent.change(input, { target: { value: 'test query' } });
    expect(input).toHaveValue('test query');
  });

  it('calls onSearch after debounce period', async () => {
    render(<SearchBar {...defaultProps} />);
    const input = screen.getByPlaceholderText('Test placeholder');

    fireEvent.change(input, { target: { value: 'test query' } });

    // Advance timers to trigger debounce
    jest.advanceTimersByTime(300);

    await waitFor(() => {
      expect(mockOnSearch).toHaveBeenCalledWith('test query');
    });
  });

  it('shows clear button when there is input', () => {
    render(<SearchBar {...defaultProps} />);
    const input = screen.getByPlaceholderText('Test placeholder');

    fireEvent.change(input, { target: { value: 'test query' } });

    const clearButton = screen.getByLabelText('Clear search');
    expect(clearButton).toBeInTheDocument();
  });

  it('clears input when clear button is clicked', () => {
    render(<SearchBar {...defaultProps} />);
    const input = screen.getByPlaceholderText('Test placeholder');

    fireEvent.change(input, { target: { value: 'test query' } });

    const clearButton = screen.getByLabelText('Clear search');
    fireEvent.click(clearButton);

    expect(input).toHaveValue('');
  });

  it('calls onSearch with empty string when cleared', async () => {
    render(<SearchBar {...defaultProps} />);
    const input = screen.getByPlaceholderText('Test placeholder');

    fireEvent.change(input, { target: { value: 'test query' } });
    jest.advanceTimersByTime(300); // Wait for debounce

    const clearButton = screen.getByLabelText('Clear search');
    fireEvent.click(clearButton);

    // Wait for debounce after clear
    jest.advanceTimersByTime(300);

    await waitFor(() => {
      expect(mockOnSearch).toHaveBeenCalledWith('');
    });
  });
});