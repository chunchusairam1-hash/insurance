import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import HeaderBar from './HeadersBar';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
interface IconProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
  fill?: string;
}

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, strokeWidth, fill, ...props }: any) => require('react').createElement('div', {
      'data-testid': `${String(prop).toLowerCase()}-icon`,
      'data-size': size,
      'data-stroke-width': strokeWidth,
      'data-fill': fill,
      ...props
    });
  }
}));

describe('HeaderBar Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Component Rendering', () => {
    it('should render the header element with correct structure', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const header = screen.getByRole('banner');
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass('w-full', 'border-b', 'border-gray-200', 'bg-white');
    });

    it('should render the main container with correct classes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const container = screen.getByRole('banner').firstChild;
      expect(container).toHaveClass(
        'max-w-[1316px]',
        'mx-auto',
        'px-4',
        'md:px-6',
        'flex',
        'items-center',
        'justify-between',
        'h-auto',
        'min-h-[48px]',
        'py-2',
        'md:py-0'
      );
    });
  });

  describe('Logo Section', () => {
    it('should render the logo section with correct structure', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const logoSection = screen.getByText('Insurance Border').closest('div');
      expect(logoSection).toHaveClass('flex', 'items-center', 'gap-2', 'md:gap-0');
    });

    it('should render the shield icon with correct props', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const shieldIcon = screen.getByTestId('shield-icon');
      expect(shieldIcon).toBeInTheDocument();
      expect(shieldIcon).toHaveAttribute('data-size', '24');
      expect(shieldIcon).toHaveAttribute('data-stroke-width', '2');
      expect(shieldIcon).toHaveAttribute('data-fill', '#D1FAE5');
      expect(shieldIcon).toHaveClass('text-blue-600');
    });

    it('should render the shield icon container with correct classes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const shieldContainer = screen.getByTestId('shield-icon').parentElement;
      expect(shieldContainer).toHaveClass(
        'w-[32px]',
        'h-[24px]',
        'sm:w-[39px]',
        'sm:h-[29px]',
        'aspect-[39/29]',
        'flex',
        'items-center',
        'justify-center',
        'bg-lightgray'
      );
    });

    it('should render the logo link with correct attributes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const logoLink = screen.getByRole('link');
      expect(logoLink).toBeInTheDocument();
      expect(logoLink).toHaveAttribute('href', '/');
      expect(logoLink).toHaveClass('no-underline', 'block');
    });

    it('should render the logo text with correct content and classes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const logoText = screen.getByText('Insurance Border');
      expect(logoText).toBeInTheDocument();
      expect(logoText).toHaveClass(
        'text-[#3D5FD1]',
        'font-[\'Bebas_Neue\']',
        'text-[20px]',
        'sm:text-[25px]',
        'font-normal',
        'leading-[24.5px]',
        'whitespace-nowrap'
      );
    });
  });

  describe('Help Button', () => {
    it('should render the help button with correct attributes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const helpButton = screen.getByRole('button', { name: 'Need Help' });
      expect(helpButton).toBeInTheDocument();
      expect(helpButton).toHaveAttribute('aria-label', 'Need Help');
    });

    it('should render the help button with correct classes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const helpButton = screen.getByRole('button', { name: 'Need Help' });
      expect(helpButton).toHaveClass(
        'flex',
        'items-center',
        'gap-[6px]',
        'rounded-[6.75px]',
        'border',
        'border-[#3D5FD1]',
        'bg-white',
        'w-auto',
        'md:w-[128px]',
        'px-3',
        'md:pl-[15px]',
        'md:pr-[16px]',
        'py-[5px]',
        'shrink-0'
      );
    });

    it('should render the phone icon with correct props', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const phoneIcon = screen.getByTestId('phone-icon');
      expect(phoneIcon).toBeInTheDocument();
      expect(phoneIcon).toHaveAttribute('data-size', '16');
      expect(phoneIcon).toHaveAttribute('data-stroke-width', '1.5');
      expect(phoneIcon).toHaveClass('text-[#99A1AF]');
    });

    it('should render the phone icon container with correct classes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const phoneContainer = screen.getByTestId('phone-icon').parentElement;
      expect(phoneContainer).toHaveClass(
        'flex',
        'items-center',
        'justify-center',
        'w-[14px]',
        'flex-none',
        'md:flex-[1_0_0]'
      );
    });

    it('should render the help text with correct content and classes', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const helpText = screen.getByText('Need Help?');
      expect(helpText).toBeInTheDocument();
      expect(helpText).toHaveClass(
        'text-[#3D5FD1]',
        'font-[\'Segoe_UI_Symbol\']',
        'text-[11.5px]',
        'sm:text-[12.108px]',
        'leading-[17.5px]',
        'h-[18px]',
        'flex',
        'items-center',
        'justify-center',
        'w-auto',
        'md:w-[75px]'
      );
    });
  });

  describe('Accessibility', () => {
    it('should have proper semantic structure', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('link')).toBeInTheDocument();
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should have proper aria-label for the help button', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const helpButton = screen.getByRole('button');
      expect(helpButton).toHaveAttribute('aria-label', 'Need Help');
    });

    it('should have accessible link text', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const logoLink = screen.getByRole('link');
      expect(logoLink).toHaveAccessibleName('Insurance Border');
    });
  });

  describe('Component Structure', () => {
    it('should render all required elements', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      // Check for header
      expect(screen.getByRole('banner')).toBeInTheDocument();

      // Check for logo elements
      expect(screen.getByTestId('shield-icon')).toBeInTheDocument();
      expect(screen.getByText('Insurance Border')).toBeInTheDocument();
      expect(screen.getByRole('link')).toBeInTheDocument();

      // Check for help button elements
      expect(screen.getByRole('button')).toBeInTheDocument();
      expect(screen.getByTestId('phone-icon')).toBeInTheDocument();
      expect(screen.getByText('Need Help?')).toBeInTheDocument();
    });

    it('should have correct element hierarchy', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const header = screen.getByRole('banner');
      const container = header.firstChild;

      // Logo section should be first child
      const logoSection = container?.firstChild;
      expect(logoSection).toContainElement(screen.getByTestId('shield-icon'));
      expect(logoSection).toContainElement(screen.getByText('Insurance Border'));

      // Help button should be second child
      const helpButton = container?.lastChild;
      expect(helpButton).toContainElement(screen.getByTestId('phone-icon'));
      expect(helpButton).toContainElement(screen.getByText('Need Help?'));
    });
  });

  describe('Icon Integration', () => {
    it('should render Shield icon with correct properties', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const shieldIcon = screen.getByTestId('shield-icon');
      expect(shieldIcon).toHaveAttribute('data-size', '24');
      expect(shieldIcon).toHaveAttribute('data-stroke-width', '2');
      expect(shieldIcon).toHaveAttribute('data-fill', '#D1FAE5');
      expect(shieldIcon).toHaveClass('text-blue-600');
    });

    it('should render Phone icon with correct properties', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const phoneIcon = screen.getByTestId('phone-icon');
      expect(phoneIcon).toHaveAttribute('data-size', '16');
      expect(phoneIcon).toHaveAttribute('data-stroke-width', '1.5');
      expect(phoneIcon).toHaveClass('text-[#99A1AF]');
    });
  });

  describe('CSS Classes and Styling', () => {
    it('should apply responsive classes correctly', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      // Check responsive classes on various elements
      const container = screen.getByRole('banner').firstChild;
      expect(container).toHaveClass('px-4', 'md:px-6', 'py-2', 'md:py-0');

      const logoSection = screen.getByText('Insurance Border').closest('div');
      expect(logoSection).toHaveClass('gap-2', 'md:gap-0');

      const shieldContainer = screen.getByTestId('shield-icon').parentElement;
      expect(shieldContainer).toHaveClass('w-[32px]', 'h-[24px]', 'sm:w-[39px]', 'sm:h-[29px]');

      const logoText = screen.getByText('Insurance Border');
      expect(logoText).toHaveClass('text-[20px]', 'sm:text-[25px]');

      const helpButton = screen.getByRole('button');
      expect(helpButton).toHaveClass('w-auto', 'md:w-[128px]', 'md:pl-[15px]', 'md:pr-[16px]');

      const helpText = screen.getByText('Need Help?');
      expect(helpText).toHaveClass('text-[11.5px]', 'sm:text-[12.108px]', 'w-auto', 'md:w-[75px]');
    });

    it('should apply color classes correctly', () => {
      render(<MemoryRouter><HeaderBar /></MemoryRouter>);

      const header = screen.getByRole('banner');
      expect(header).toHaveClass('bg-white', 'border-gray-200');

      const shieldIcon = screen.getByTestId('shield-icon');
      expect(shieldIcon).toHaveClass('text-blue-600');

      const logoText = screen.getByText('Insurance Border');
      expect(logoText).toHaveClass('text-[#3D5FD1]');

      const helpButton = screen.getByRole('button');
      expect(helpButton).toHaveClass('border-[#3D5FD1]', 'bg-white');

      const phoneIcon = screen.getByTestId('phone-icon');
      expect(phoneIcon).toHaveClass('text-[#99A1AF]');

      const helpText = screen.getByText('Need Help?');
      expect(helpText).toHaveClass('text-[#3D5FD1]');
    });
  });

  describe('Component Isolation', () => {
    it('should render independently without props', () => {
      expect(() => render(<MemoryRouter><HeaderBar /></MemoryRouter>)).not.toThrow();
    });

    it('should be a functional component', () => {
      const { container } = render(<MemoryRouter><HeaderBar /></MemoryRouter>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
// End of file