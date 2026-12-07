import React from 'react';

export function Logo({ compact = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Pinterest Logo"
      >
        <circle cx="16" cy="16" r="16" fill="#E60023" />
        <path
          d="M16.4 7.2C11.1 7.2 8.2 10.7 8.2 14.5C8.2 16.3 9.2 18.6 10.8 19.3C11.1 19.4 11.3 19.3 11.4 19L11.7 17.8C11.8 17.5 11.7 17.4 11.5 17.1C11 16.5 10.6 15.5 10.6 14.3C10.6 11.6 12.7 9.2 16.1 9.2C19.1 9.2 21 11 21 13.7C21 17 19.3 19.3 17.1 19.3C15.9 19.3 15 18.3 15.3 17.1C15.6 15.7 16.3 14.1 16.3 13.1C16.3 12.1 15.8 11.3 14.7 11.3C13.4 11.3 12.4 12.6 12.4 14.4C12.4 15.5 12.8 16.3 12.8 16.3L11.2 23.1C10.9 24.4 11 26.2 11.1 26.6C11.1 26.8 11.3 26.9 11.5 26.7C11.7 26.4 12.9 24.9 13.4 23.3L14.2 20.1C14.7 20.9 16 21.6 17.4 21.6C21.5 21.6 24.4 17.9 24.4 13.5C24.4 9.7 21.1 7.2 16.4 7.2Z"
          fill="#FFFFFF"
        />
      </svg>
      {!compact && (
        <span
          style={{
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: '#E60023',
          }}
        >
          Pinterest
        </span>
      )}
    </div>
  );
}
