import { Link as LinkComponent } from 'react-router-dom'
import { keyframes, Skeleton, styled } from '@mui/material'

export const Link = styled(LinkComponent)`
  text-decoration: none;
  color: inherit;
  display: block;
  &:hover {
    text-decoration: none;
  }
`;

const bounceAnimation = keyframes`
  0%   { transform: scale(1) translateY(0); }
  50%  { transform: scale(1.4) translateY(-4px); }
  100% { transform: scale(1) translateY(0); }
`;

export const BouncingSkeleton = styled(Skeleton)(() => ({
  animation: `${bounceAnimation} 1s infinite`,
  backgroundColor: 'rgba(99,220,190,0.3) !important',
  borderRadius: '50%',
}));

export const SearchField = styled('input')`
  padding: 9px 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  color: #e8eaf0;
  font-family: 'DM Mono', monospace;
  font-size: 13px;
  outline: none;
  width: 100%;
  max-width: 280px;
  transition: border-color 0.2s, box-shadow 0.2s;
  &::placeholder {
    color: #5a607a;
  }
  &:focus {
    border-color: #63dcbe;
    box-shadow: 0 0 0 3px rgba(99, 220, 190, 0.1);
  }
`;

export const CurveButton = styled('button')`
  border-radius: 10px;
  background: #63dcbe;
  color: #0d0f14;
  padding: 9px 20px;
  border: none;
  cursor: pointer;
  font-family: 'Syne', sans-serif;
  font-weight: 700;
  font-size: 13px;
  white-space: nowrap;
  transition: transform 0.15s, box-shadow 0.15s, background 0.2s;
  &:hover {
    background: #4ecfb0;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(99, 220, 190, 0.25);
  }
  &:active {
    transform: translateY(0);
  }
`;