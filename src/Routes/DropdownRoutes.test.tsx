import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import DropdownRoutes from './DropdownRoutes';

// Mock all page components to isolate routing tests and avoid deep dependency issues
jest.mock('../getquote/LifeQuotes/LifeInsuranceForm', () => () => require('react').createElement('div', { "data-testid": "life-insurance-form" }, "Life Insurance Form"));
jest.mock('../getquote/LifeQuotes/ContactDeliveryStep', () => () => require('react').createElement('div', { "data-testid": "contact-delivery-step" }, "Contact Delivery Step"));
jest.mock('../BusinessDropdown/Umbrellaforbusiness/BusinessUmbrellaStart', () => () => require('react').createElement('div', { "data-testid": "business-umbrella-start" }, "Business Umbrella Start"));
jest.mock('../BusinessDropdown/OceanMarineInsurance/OceanMarineIntake', () => () => require('react').createElement('div', { "data-testid": "ocean-marine-intake" }, "Ocean Marine Intake"));
jest.mock('../getquote/CropQuotes/FarmApplicantForm', () => () => require('react').createElement('div', { "data-testid": "farm-applicant-form" }, "Farm Applicant Form"));

describe('DropdownRoutes', () => {
  test('routes to ContactDeliveryStep on /', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <DropdownRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByTestId('contact-delivery-step')).toBeInTheDocument();
  });

  test('routes to LifeInsuranceForm on /life/term', async () => {
    render(
      <MemoryRouter initialEntries={['/life/term']}>
        <DropdownRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByTestId('life-insurance-form')).toBeInTheDocument();
  });

  test('routes to BusinessUmbrellaStart on /business/umbrella', async () => {
    render(
      <MemoryRouter initialEntries={['/business/umbrella']}>
        <DropdownRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByTestId('business-umbrella-start')).toBeInTheDocument();
  });

  test('routes to OceanMarineIntake on /business/marine', async () => {
    render(
      <MemoryRouter initialEntries={['/business/marine']}>
        <DropdownRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByTestId('ocean-marine-intake')).toBeInTheDocument();
  });

  test('routes to FarmApplicantForm on /agri/equipment', async () => {
    render(
      <MemoryRouter initialEntries={['/agri/equipment']}>
        <DropdownRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByTestId('farm-applicant-form')).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
