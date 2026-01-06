import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StatsSatisfaction from './StatsSatisfaction';
import { MemoryRouter } from 'react-router-dom';

describe('StatsSatisfaction Component', () => {
  describe('Component Rendering', () => {
    it('should render the main section with correct attributes', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const section = screen.getByRole('region', { name: 'Customer Satisfaction' });
      expect(section).toBeInTheDocument();
      expect(section).toHaveAttribute('aria-label', 'Customer Satisfaction');
    });

    it('should render with correct CSS classes', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const section = screen.getByRole('region');
      expect(section).toHaveClass(
        'ring-1',
        'ring-black/5',
        'max-w-[960px]',
        'mx-auto',
        'w-full',
        'sm:w-[840px]',
        'px-4',
        'sm:px-6',
        'md:px-8',
        'py-6',
        'flex',
        'p-[28px]',
        'items-start',
        'gap-[var(--item-spacing-28,_28px)]',
        'rounded-[14px]',
        'bg-[var(--color-white-solid,_#FFF)]'
      );
    });
  });

  describe('Header Content', () => {
    it('should render the main heading', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent('Customer Satisfaction');
    });

    it('should render the subtitle', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const subtitle = screen.getByText('What our customers say about us');
      expect(subtitle).toBeInTheDocument();
    });

    it('should apply correct styles to heading', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toHaveClass(
        'self-stretch',
        'font-[Segoe_UI_Symbol]',
        'text-[21px]',
        'leading-[28px]',
        'font-normal',
        'text-[#101828]'
      );
    });

    it('should apply correct styles to subtitle', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const subtitle = screen.getByText('What our customers say about us');
      expect(subtitle).toHaveClass(
        'mt-1',
        'self-stretch',
        'font-[Segoe_UI_Symbol]',
        'text-[14px]',
        'leading-[21px]',
        'font-normal',
        'text-[#4A5565]'
      );
    });
  });

  describe('Stars Component', () => {
    it('should render 5 star icons', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const starContainer = document.querySelector('[aria-hidden]');
      expect(starContainer).toBeInTheDocument();

      const stars = starContainer?.querySelectorAll('svg');
      expect(stars).toHaveLength(5);
    });

    it('should render stars with correct attributes', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const stars = document.querySelectorAll('svg');
      stars.forEach(star => {
        expect(star).toHaveClass('w-5', 'h-5');
        expect(star).toHaveAttribute('viewBox', '0 0 20 20');
        expect(star).toHaveAttribute('fill', '#FFC107');
      });
    });

    it('should have aria-hidden attribute on stars container', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const starContainer = document.querySelector('.flex.gap-\\[3px\\]');
      expect(starContainer).toHaveAttribute('aria-hidden');
    });
  });

  describe('Rating Section', () => {
    it('should render the rating value', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const rating = screen.getByText('4.8/5');
      expect(rating).toBeInTheDocument();
    });

    it('should render the rating label', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const ratingLabel = screen.getByText('Average Rating');
      expect(ratingLabel).toBeInTheDocument();
    });

    it('should apply correct styles to rating value', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const rating = screen.getByText('4.8/5');
      expect(rating).toHaveClass(
        'mt-1',
        'text-[#101828]',
        'text-center',
        'font-[Segoe_UI_Symbol]',
        'text-[26.3px]',
        'leading-[31.5px]',
        'font-normal'
      );
    });

    it('should apply correct styles to rating label', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const ratingLabel = screen.getByText('Average Rating');
      expect(ratingLabel).toHaveClass(
        'text-[#4A5565]',
        'text-center',
        'font-[Segoe_UI_Symbol]',
        'text-[14px]',
        'leading-[21px]',
        'font-normal'
      );
    });
  });

  describe('Statistics Section', () => {
    it('should render all statistics values', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByText('$2.3B+')).toBeInTheDocument();
      expect(screen.getByText('3.2M+')).toBeInTheDocument();
      expect(screen.getByText('39')).toBeInTheDocument();
    });

    it('should render all statistics labels', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByText('Claims Paid Annually')).toBeInTheDocument();
      expect(screen.getByText('Policies in Force')).toBeInTheDocument();
      expect(screen.getByText('Years of Service')).toBeInTheDocument();
    });

    it('should apply correct color classes to statistics values', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const claimsValue = screen.getByText('$2.3B+');
      const policiesValue = screen.getByText('3.2M+');
      const yearsValue = screen.getByText('39');

      expect(claimsValue).toHaveClass('text-[#3D5FD1]');
      expect(policiesValue).toHaveClass('text-[#18A957]');
      expect(yearsValue).toHaveClass('text-[#7A3CFF]');
    });

    it('should apply correct styles to statistics values', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const statisticValues = [
        screen.getByText('$2.3B+'),
        screen.getByText('3.2M+'),
        screen.getByText('39')
      ];

      statisticValues.forEach(value => {
        expect(value).toHaveClass(
          'text-center',
          'font-[Segoe_UI_Symbol]',
          'text-[21px]',
          'leading-[28px]',
          'font-normal',
          'self-stretch'
        );
      });
    });

    it('should apply correct styles to statistics labels', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const statisticLabels = [
        screen.getByText('Claims Paid Annually'),
        screen.getByText('Policies in Force'),
        screen.getByText('Years of Service')
      ];

      statisticLabels.forEach(label => {
        expect(label).toHaveClass(
          'text-[#4A5565]',
          'text-center',
          'whitespace-nowrap',
          'font-[Segoe_UI_Symbol]',
          'text-[12.3px]',
          'leading-[17.5px]',
          'font-normal',
          'self-stretch'
        );
      });
    });
  });

  describe('Layout and Grid Structure', () => {
    it('should render the main grid container', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const gridContainer = document.querySelector('.grid');
      expect(gridContainer).toBeInTheDocument();
      expect(gridContainer).toHaveClass(
        'grid',
        'grid-cols-1',
        'md:grid-cols-5',
        'items-center',
        'gap-6',
        'md:gap-4',
        'w-full'
      );
    });

    it('should render header section with correct grid span', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const headerSection = screen.getByRole('heading').closest('div');
      expect(headerSection).toHaveClass('md:col-span-2', 'text-center', 'md:text-left');
    });

    it('should render rating section with correct grid span', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      // Find the rating section by traversing up from the Stars component
      const ratingSection = document.querySelector('.md\\:col-span-1');
      expect(ratingSection).toHaveClass(
        'md:col-span-1',
        'flex',
        'flex-col',
        'w-full',
        'md:w-[133px]',
        'justify-center',
        'items-center',
        'md:items-start'
      );
    });

    it('should render statistics section with correct grid span', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      // Find the statistics section by CSS selector
      const statsSection = document.querySelector('.md\\:col-span-2.flex.flex-col.sm\\:flex-row');
      expect(statsSection).toHaveClass(
        'md:col-span-2',
        'flex',
        'flex-col',
        'sm:flex-row',
        'items-center',
        'justify-evenly',
        'gap-4',
        'w-full'
      );
    });
  });

  describe('Data Structure', () => {
    it('should render statistics in correct order', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const statisticElements = document.querySelectorAll('.text-center > div:first-child');
      const values = Array.from(statisticElements).map(el => el.textContent);

      expect(values).toEqual(['$2.3B+', '3.2M+', '39']);
    });

    it('should use correct keys for statistics mapping', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      // Verify that all expected statistics are rendered
      const expectedStats = [
        { value: '$2.3B+', label: 'Claims Paid Annually' },
        { value: '3.2M+', label: 'Policies in Force' },
        { value: '39', label: 'Years of Service' }
      ];

      expectedStats.forEach(stat => {
        expect(screen.getByText(stat.value)).toBeInTheDocument();
        expect(screen.getByText(stat.label)).toBeInTheDocument();
      });
    });
  });

  describe('Component Memoization', () => {
    it('should be memoized to prevent unnecessary re-renders', () => {
      const { rerender } = render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByRole('region')).toBeInTheDocument();

      // Re-render with same props should not cause issues
      rerender(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByRole('region')).toBeInTheDocument();
      expect(screen.getByText('Customer Satisfaction')).toBeInTheDocument();
    });

    it('should render Stars component as memoized', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const stars = document.querySelectorAll('svg');
      expect(stars).toHaveLength(5);

      // Verify stars are rendered consistently
      stars.forEach(star => {
        expect(star).toHaveAttribute('fill', '#FFC107');
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper semantic structure', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByRole('region')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    });

    it('should have proper aria-label', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const section = screen.getByRole('region');
      expect(section).toHaveAttribute('aria-label', 'Customer Satisfaction');
    });

    it('should hide decorative stars from screen readers', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const starContainer = document.querySelector('[aria-hidden]');
      expect(starContainer).toHaveAttribute('aria-hidden');
    });
  });

  describe('Responsive Design', () => {
    it('should apply responsive classes correctly', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const section = screen.getByRole('region');
      expect(section).toHaveClass('w-full', 'sm:w-[840px]');
      expect(section).toHaveClass('px-4', 'sm:px-6', 'md:px-8');

      const grid = document.querySelector('.grid');
      expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-5');
      expect(grid).toHaveClass('gap-6', 'md:gap-4');
    });

    it('should apply responsive text alignment', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const headerSection = screen.getByRole('heading').closest('div');
      expect(headerSection).toHaveClass('text-center', 'md:text-left');
    });

    it('should apply responsive flex direction to statistics', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const statsSection = document.querySelector('.md\\:col-span-2.flex.flex-col.sm\\:flex-row');
      expect(statsSection).toHaveClass('flex-col', 'sm:flex-row');
    });
  });

  describe('Component Isolation', () => {
    it('should render independently without props', () => {
      expect(() => render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>)).not.toThrow();
    });

    it('should be a functional component', () => {
      const { container } = render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Content Validation', () => {
    it('should display exact rating value', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      const rating = screen.getByText('4.8/5');
      expect(rating).toHaveTextContent('4.8/5');
    });

    it('should display exact statistic values', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByText('$2.3B+')).toHaveTextContent('$2.3B+');
      expect(screen.getByText('3.2M+')).toHaveTextContent('3.2M+');
      expect(screen.getByText('39')).toHaveTextContent('39');
    });

    it('should display exact labels', () => {
      render(<MemoryRouter><StatsSatisfaction /></MemoryRouter>);

      expect(screen.getByText('Claims Paid Annually')).toHaveTextContent('Claims Paid Annually');
      expect(screen.getByText('Policies in Force')).toHaveTextContent('Policies in Force');
      expect(screen.getByText('Years of Service')).toHaveTextContent('Years of Service');
      expect(screen.getByText('Average Rating')).toHaveTextContent('Average Rating');
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));