console.log("Email Writer Extension - Content Script Loaded");

function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}

function getEmailContent() {
    const selectors = [
        '.h7',
        '.a3s.aiL',
        '.gmail_quote',
        '[role="presentation"]'
    ];
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            const text = content.innerText.trim();
            if (text) {
                return text;
            }
        }
    }
    return '';
}

function findComposeToolbar() {
    const selectors = [
        '.aDh',
        '.btC',
        '[role = "toolbar"]',
        '.gU.Up'
    ];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if (toolbar) {
            return toolbar;
        }
    }
    return null;
}

function injectButton(){
    const existingButton = document.querySelector('.ai-reply-button');
    if(existingButton){
        return;
    }
    const toolbar = findComposeToolbar();
    if (!toolbar) {
        console.log("Toolbar not found");
        return;
    }

    console.log("Toolbar found, creating AI button");
    const button = createAIButton();
    button.classList.add('ai-reply-button');

    button.addEventListener('click', async() => {
        try {
            button.innerHTML='Generating...';
            button.disabled = true;

            const emailContent = getEmailContent();
            if (!emailContent) {
                throw new Error('Could not find email content. Open an email before generating a reply.');
            }
            const response = await fetch('http://localhost:8080/api/email/generate', {
                method:'POST',
                headers:{
                    'Content-Type': 'application/json',   
                },
                body: JSON.stringify({
                    content: emailContent,
                    tone: "professional"
                })
            });
            if(!response.ok){
                const errorDetails = await response.text();
                throw new Error(`API request failed (${response.status}): ${errorDetails || response.statusText}`);
            }

            const generatedReply = await response.text();
            const composeBox = document.querySelector('[role = "textbox"][g-editable="true"]');

            if(composeBox){
                composeBox.focus();
                document.execCommand('insertText', false, generatedReply);
            }else{
                console.log("ComposeBox was not found");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to generate the reply");
        } finally{
            button.innerHTML = 'AI Reply';
            button.disabled = false; 
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for(const mutation of mutations){
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(
            node => node.nodeType === node.ELEMENT_NODE && 
            (node.matches('.aDh, .btC, [role = "dialog"]') || node.querySelector('.aDh, .btC, [role = "dialog"]')));
        
        if(hasComposeElements){
            console.log("Compose Window Detected");
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, {
    childList: true,
    subtree:true
});
