// Test stand in for @forge/react: every UI Kit component becomes a plain named element.
import React from 'react';

// SectionMessage shows its title as a prop; render it as text too.
export const SectionMessage = ({ title, children, ...rest }) => React.createElement('SectionMessage', rest, title || null, children);

// DynamicTable takes its cells as props; render them as children so tests can read them.
export const DynamicTable = ({ head, rows }) =>
  React.createElement(
    'DynamicTable',
    null,
    React.createElement('Head', null, ...(head?.cells || []).map((c) => React.createElement('Cell', { key: c.key }, c.content))),
    ...(rows || []).map((r) => React.createElement('Row', { key: r.key }, ...r.cells.map((c) => React.createElement('Cell', { key: c.key }, c.content)))),
  );
export const Badge = 'Badge';
export const BarChart = 'BarChart';
export const Box = 'Box';
export const Button = 'Button';
export const ButtonGroup = 'ButtonGroup';
export const Calendar = 'Calendar';
export const Checkbox = 'Checkbox';
export const Code = 'Code';
export const CodeBlock = 'CodeBlock';
export const DatePicker = 'DatePicker';
export const DonutChart = 'DonutChart';
export const EmptyState = 'EmptyState';
export const ErrorMessage = 'ErrorMessage';
export const Form = 'Form';
export const FormFooter = 'FormFooter';
export const FormHeader = 'FormHeader';
export const FormSection = 'FormSection';
export const Heading = 'Heading';
export const HelperMessage = 'HelperMessage';
export const Icon = 'Icon';
export const Image = 'Image';
export const Inline = 'Inline';
export const Label = 'Label';
export const Link = 'Link';
export const LinkButton = 'LinkButton';
export const List = 'List';
export const ListItem = 'ListItem';
export const LoadingButton = 'LoadingButton';
export const Lozenge = 'Lozenge';
export const Modal = 'Modal';
export const ModalBody = 'ModalBody';
export const ModalFooter = 'ModalFooter';
export const ModalHeader = 'ModalHeader';
export const ModalTitle = 'ModalTitle';
export const ModalTransition = 'ModalTransition';
export const ProgressBar = 'ProgressBar';
export const Radio = 'Radio';
export const RadioGroup = 'RadioGroup';
export const Range = 'Range';
export const Select = 'Select';
export const SectionMessageAction = 'SectionMessageAction';
export const Spinner = 'Spinner';
export const Stack = 'Stack';
export const Strong = 'Strong';
export const Em = 'Em';
export const Tab = 'Tab';
export const TabList = 'TabList';
export const TabPanel = 'TabPanel';
export const Tabs = 'Tabs';
export const Tag = 'Tag';
export const TagGroup = 'TagGroup';
export const Text = 'Text';
export const TextArea = 'TextArea';
export const Textfield = 'Textfield';
export const Toggle = 'Toggle';
export const Tooltip = 'Tooltip';
export const User = 'User';
export const xcss = (style) => style;
export const useProductContext = () => ({ siteUrl: 'https://example.atlassian.net' });
const ForgeReconciler = { render: (element) => { globalThis.__forgeRendered = element; } };
export default ForgeReconciler;
