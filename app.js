document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('icpForm');
    const generatePdfBtn = document.getElementById('generatePdf');
    const loadingModal = document.getElementById('loadingModal');

    // PDF generation handler
    generatePdfBtn.addEventListener('click', function() {
        if (validateForm()) {
            generatePDF();
        }
    });

    // Form validation
    function validateForm() {
        const requiredFields = [
            'your_name',
            'your_email', 
            'company_name',
            'event_type'
        ];

        let isValid = true;
        let firstInvalidField = null;

        requiredFields.forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (!field.value.trim()) {
                field.style.borderColor = '#ff5459';
                if (!firstInvalidField) {
                    firstInvalidField = field;
                }
                isValid = false;
            } else {
                field.style.borderColor = '';
            }
        });

        if (!isValid) {
            alert('Please fill in all required fields.');
            if (firstInvalidField) {
                firstInvalidField.focus();
            }
        }

        return isValid;
    }

    // Collect form data
    function collectFormData() {
        const formData = {
            basicInfo: {
                name: document.getElementById('your_name').value,
                email: document.getElementById('your_email').value,
                company: document.getElementById('company_name').value,
                eventType: document.getElementById('event_type').value,
                locations: document.getElementById('event_locations').value
            },
            audience: {
                seniorityLevel: getCheckboxValues('seniority_level'),
                techIT: getCheckboxValues('tech_it'),
                product: getCheckboxValues('product'),
                marketingCustomer: getCheckboxValues('marketing_customer'),
                coreBusiness: getCheckboxValues('core_business')
            },
            problemChallenge: document.getElementById('problem_challenge').value,
            targetCompanies: {
                revenue: getCheckboxValues('revenue_range'),
                headcount: getCheckboxValues('headcount_range'),
                targetAccounts: getRadioValue('target_accounts'),
                exclusionAccounts: getRadioValue('exclusion_accounts'),
                industry: getCheckboxValues('industry')
            },
            additionalContext: document.getElementById('additional_context').value
        };

        return formData;
    }

    // Helper function to get checkbox values
    function getCheckboxValues(name) {
        const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
        return Array.from(checkboxes).map(cb => cb.value);
    }

    // Helper function to get radio button value
    function getRadioValue(name) {
        const radio = document.querySelector(`input[name="${name}"]:checked`);
        return radio ? radio.value : '';
    }

    // Generate PDF
    function generatePDF() {
        // Show loading modal
        loadingModal.classList.remove('hidden');

        // Small delay to show loading state
        setTimeout(() => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                const formData = collectFormData();

                // Set up PDF styling
                const primaryColor = [29, 209, 161]; // Teal color
                const textColor = [44, 62, 80]; // Dark text
                const lightGray = [245, 245, 245]; // Light background

                let yPosition = 20;
                const pageWidth = doc.internal.pageSize.width;
                const margin = 20;
                const contentWidth = pageWidth - (margin * 2);

                // Add logo (circular teal background)
                doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
                doc.circle(30, yPosition + 5, 8, 'F');
                
                // Title
                doc.setFontSize(24);
                doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
                doc.text('ICP Briefing Document', 50, yPosition + 8);
                
                yPosition += 30;

                // Basic Information Section
                yPosition = addSection(doc, 'Basic Information', yPosition, [
                    ['Name', formData.basicInfo.name],
                    ['Email', formData.basicInfo.email],
                    ['Company Name', formData.basicInfo.company],
                    ['Event Type', formData.basicInfo.eventType],
                    ['Top 3 Locations', formData.basicInfo.locations || 'Not specified']
                ], primaryColor, textColor, contentWidth, margin);

                // Audience Section
                const audienceData = [
                    ['Seniority Level', formatArrayValues(formData.audience.seniorityLevel)],
                    ['Technology & IT', formatArrayValues(formData.audience.techIT)],
                    ['Product', formatArrayValues(formData.audience.product)],
                    ['Marketing & Customer', formatArrayValues(formData.audience.marketingCustomer)],
                    ['Core Business Functions', formatArrayValues(formData.audience.coreBusiness)]
                ];
                yPosition = addSection(doc, 'Getting to know your Audience', yPosition, audienceData, primaryColor, textColor, contentWidth, margin);

                // Problem/Challenge Section
                yPosition = addSection(doc, 'Problem/Challenge', yPosition, [
                    ['Challenge Description', formData.problemChallenge || 'Not specified']
                ], primaryColor, textColor, contentWidth, margin);

                // Target Companies Section
                const targetCompaniesData = [
                    ['Revenue Range', formatArrayValues(formData.targetCompanies.revenue)],
                    ['Headcount Range', formatArrayValues(formData.targetCompanies.headcount)],
                    ['Target Accounts List', formData.targetCompanies.targetAccounts || 'Not specified'],
                    ['Exclusion Accounts List', formData.targetCompanies.exclusionAccounts || 'Not specified'],
                    ['Industry', formatArrayValues(formData.targetCompanies.industry)]
                ];
                yPosition = addSection(doc, 'Target Companies', yPosition, targetCompaniesData, primaryColor, textColor, contentWidth, margin);

                // Additional Context Section
                yPosition = addSection(doc, 'Additional Context', yPosition, [
                    ['Additional Context', formData.additionalContext || 'Not specified']
                ], primaryColor, textColor, contentWidth, margin);

                // Generate filename
                const filename = `${formData.basicInfo.company} ${formData.basicInfo.eventType}.pdf`;

                // Save the PDF
                doc.save(filename);

            } catch (error) {
                console.error('Error generating PDF:', error);
                alert('Error generating PDF. Please try again.');
            } finally {
                // Hide loading modal
                loadingModal.classList.add('hidden');
            }
        }, 500);
    }

    // Helper function to add a section to PDF
    function addSection(doc, title, yPos, data, primaryColor, textColor, contentWidth, margin) {
        let currentY = yPos;

        // Check if we need a new page
        if (currentY > 250) {
            doc.addPage();
            currentY = 20;
        }

        // Section title
        doc.setFontSize(16);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(title, margin, currentY);
        currentY += 10;

        // Add underline
        doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setLineWidth(0.5);
        doc.line(margin, currentY - 2, margin + contentWidth, currentY - 2);
        currentY += 5;

        // Section content
        doc.setFontSize(10);
        doc.setTextColor(textColor[0], textColor[1], textColor[2]);

        data.forEach(([label, value]) => {
            // Check if we need a new page
            if (currentY > 270) {
                doc.addPage();
                currentY = 20;
            }

            // Label
            doc.setFont(undefined, 'bold');
            doc.text(label + ':', margin, currentY);
            
            // Value (handle long text with wrapping)
            doc.setFont(undefined, 'normal');
            const valueText = value.toString();
            const lines = doc.splitTextToSize(valueText, contentWidth - 60);
            
            if (lines.length === 1) {
                doc.text(lines[0], margin + 60, currentY);
                currentY += 8;
            } else {
                lines.forEach((line, index) => {
                    doc.text(line, margin + (index === 0 ? 60 : 0), currentY);
                    currentY += 6;
                });
                currentY += 2;
            }
        });

        return currentY + 15; // Add space after section
    }

    // Helper function to format array values
    function formatArrayValues(array) {
        if (!array || array.length === 0) {
            return 'None selected';
        }
        return array.join(', ');
    }

    // Clear field styling on input
    const requiredInputs = ['your_name', 'your_email', 'company_name', 'event_type'];
    requiredInputs.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        field.addEventListener('input', function() {
            this.style.borderColor = '';
        });
    });

    // Add smooth scrolling behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Form interaction enhancements
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const radioButtons = document.querySelectorAll('input[type="radio"]');

    // Add keyboard navigation for checkboxes
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.checked = !this.checked;
            }
        });
    });

    // Add keyboard navigation for radio buttons
    radioButtons.forEach(radio => {
        radio.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.checked = true;
            }
        });
    });

    // Auto-resize textareas
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(textarea => {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    });

    // Form progress indicator (optional enhancement)
    function updateFormProgress() {
        const totalFields = document.querySelectorAll('input[required], textarea[required]').length;
        const filledFields = Array.from(document.querySelectorAll('input[required], textarea[required]'))
            .filter(field => field.value.trim() !== '').length;
        
        const progress = (filledFields / totalFields) * 100;
        
        // You could add a progress bar here if desired
        console.log(`Form completion: ${Math.round(progress)}%`);
    }

    // Update progress on input changes
    const allInputs = document.querySelectorAll('input, textarea, select');
    allInputs.forEach(input => {
        input.addEventListener('input', updateFormProgress);
        input.addEventListener('change', updateFormProgress);
    });

    // Initialize form
    updateFormProgress();

    // Prevent form submission on Enter key in text inputs
    const textInputs = document.querySelectorAll('input[type="text"], input[type="email"]');
    textInputs.forEach(input => {
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
            }
        });
    });
});