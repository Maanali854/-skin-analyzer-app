// ============================================================
// SkinAnalyzer Pro - التحليل الذكي مع فصل الصفحات ونظام الدفع
// ============================================================

const API_URL = 'https://script.google.com/macros/s/AKfycbzG6F3CzyHBGZitzw60-bheIazAGbLpt2IASvBjai0fkWBYP9HesGlZQHWK_yTeyArv0w/exec';

let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let userScores = { 'دهنية': 0, 'جافة': 0, 'مختلطة': 0, 'عادية': 0, 'حساسة': 0 };
let currentTreatmentPlan = null;
let currentSkinType = '';
let selectedProblem = null;

// قاعدة بيانات المشاكل الشائعة مع العلاجات المخصصة
const problemsDatabase = {
    'حب الشباب': {
        icon: '🦠',
        price: '49',
        treatments: {
            cleanser: '• غسول رغوي بحمض الساليسيليك 2%\n• غسول بالزنك PCA\n• غسول بالكبريت',
            morningRoutine: '• تونر مقشر (حمض الساليسيليك)\n• سيروم نياسيناميد 10%\n• مرطب هلامي خالٍ من الزيوت\n• واقي شمس خالٍ من الزيوت SPF 50',
            eveningRoutine: '• غسول منظم للزهم\n• سيروم أدابالين 0.1% أو تريتينوين\n• علاج نقطي بيروكسيد البنزويل\n• مرطب هلامي خفيف',
            exfoliants: '• BHA (حمض الساليسيليك) 2-3 مرات أسبوعيًا\n• قناع طيني أسبوعيًا',
            procedures: '• تقشير كيميائي BHA في العيادة\n• ليزر ديود لتنظيم الزهم\n• علاج ضوئي PDT',
            diet: '• تقليل السكريات ومنتجات الألبان\n• زيادة الزنك (مكسرات، بقوليات)\n• شرب 3 لتر ماء يوميًا',
            whitening: '• أزيلايك أسيد لعلاج الحبوب والتصبغات\n• حمض الكوجيك لتبقيع ما بعد الحبوب',
            precautions: '• عدم العبث بالحبوب\n• واقي شمس يومي\n• تجنب المنتجات الزيتية'
        }
    },
    'الكلف (Melasma)': {
        icon: '🌞',
        price: '59',
        treatments: {
            cleanser: '• غسول لطيف مع نياسيناميد\n• غسول بحمض الجليكوليك 5% (مرتين أسبوعيًا)',
            morningRoutine: '• تونر فيتامين C 15% + فيروليك\n• سيروم ترانيكساميك أسيد أو حمض الكوجيك\n• مرطب نياسيناميد 5%\n• واقي شمس معدني SPF 50+ مع أكسيد الحديد',
            eveningRoutine: '• غسول لطيف\n• سيروم هيدروكينون 4% (بوصفة) أو أزيلايك أسيد 20%\n• مرطب نياسيناميد + سيراميد\n• كريم مفتح موضعي على البقع',
            exfoliants: '• حمض الجليكوليك 10-15% أسبوعيًا\n• قناع فيتامين C أسبوعيًا',
            procedures: '• تقشير كيميائي (حمض الجليكوليك، TCA منخفض)\n• ليزر Q-Switch Nd:YAG\n• ميكرونيدلينغ مع سيروم مفتح',
            diet: '• فيتامين C (جوافة، كيوي، فلفل رومي)\n• جلوتاثيون طبيعي (طماطم مطبوخة، كركم)\n• تجنب الشمس قدر الإمكان',
            whitening: '• هيدروكينون 4% (بوصفة) لفترة محدودة\n• تركيبة ثلاثية تحت إشراف طبي\n• ترانيكساميك أسيد موضعي وفموي',
            precautions: '• واقي شمس SPF 50+ مع أكسيد الحديد\n• تجنب أشعة الشمس المباشرة\n• عدم استخدام الهيدروكينون أكثر من 3-4 أشهر'
        }
    },
    'النمش والكلف النمشي': {
        icon: '🔴',
        price: '49',
        treatments: {
            cleanser: '• غسول بحمض الجليكوليك 5-10%\n• غسول لطيف مع فيتامين C',
            morningRoutine: '• تونر فيتامين C 15% + فيروليك\n• سيروم حمض الكوجيك أو أزيلايك أسيد\n• مرطب مع نياسيناميد\n• واقي شمس معدني SPF 50',
            eveningRoutine: '• غسول لطيف\n• سيروم رتينويدات (أدابالين أو تريتينوين)\n• مرطب مع نياسيناميد وسيراميد\n• كريم مفتح موضعي',
            exfoliants: '• حمض الجليكوليك 10% أو حمض المندليك أسبوعيًا\n• قناع فيتامين C',
            procedures: '• تقشير كيميائي بحمض الجليكوليك أو TCA منخفض\n• ليزر Q-Switch\n• ليزر IPL للبقع السطحية',
            diet: '• مضادات أكسدة عالية (توت، رمان، شاي أخضر)\n• فيتامين C و E\n• تقليل التعرض للشمس',
            whitening: '• فيتامين C بتركيز 15-20%\n• أزيلايك أسيد\n• حمض الكوجيك مع الأربوتين',
            precautions: '• واقي شمس يومي\n• تجنب أشعة الشمس المباشرة\n• استخدام القبعات والنظارات الشمسية'
        }
    },
    'الزوان (الصدفية)': {
        icon: '🔄',
        price: '69',
        treatments: {
            cleanser: '• غسول زيتي خالٍ من الصابون\n• غسول كريمي بالسيراميد\n• حمامات الشوفان الغروي',
            morningRoutine: '• تونر مهدئ خالٍ من الكحول\n• سيروم مرطب (حمض الهيالورونيك، سيراميد)\n• مرطب غني بالدهون مع كولوييدال أوتميل\n• واقي شمس معدني',
            eveningRoutine: '• غسول زيتي لطيف\n• كريم كورتيكوستيرويد موضعي (بوصفة) على المناطق المصابة\n• مرطب كثيف مهدئ\n• كريم فيتامين D نظير (بوصفة)',
            exfoliants: '• تجنب التقشير الميكانيكي\n• حمض اللاكتيك 5% (بحذر شديد)\n• حمامات الشوفان',
            procedures: '• علاج ضوئي (UVB) تحت إشراف طبي\n• حقن بيولوجيات في الحالات الشديدة\n• كربوكسي ثيرابي',
            diet: '• أوميغا 3 (أسماك زيتية، زيت زيتون)\n• فيتامين D\n• تجنب الأطعمة المسببة للالتهاب',
            whitening: '• فيتامين C لتفتيح التصبغات المتبقية\n• نياسيناميد لتحسين الحاجز الجلدي',
            precautions: '• تجنب الخدش والحكة\n• استخدام مرطبات كثيفة\n• استشارة طبيب جلدية متخصصة'
        }
    },
    'الجفاف المزمن': {
        icon: '💧',
        price: '39',
        treatments: {
            cleanser: '• غسول كريمي خالٍ من الصابون\n• زيت للغسيل\n• ماء ميسيلار',
            morningRoutine: '• تونر مرطب (حمض الهيالورونيك، بانثينول)\n• سيروم حمض الهيالورونيك عالي الوزن\n• مرطب غني بالسيراميد وزبدة الشيا\n• واقي شمس مرطب معدني',
            eveningRoutine: '• غسول كريمي\n• سيروم ترميمي (سيراميد، سكوالين)\n• مرطب ليلي كثيف\n• مصل دهني',
            exfoliants: '• حمض اللاكتيك 5% (كل 10-14 يومًا)\n• قناع مرطب أسبوعيًا',
            procedures: '• حقن حمض الهيالورونيك (ميزوثيرابي)\n• ليزر ترموبلاستي\n• كربوكسي ثيرابي',
            diet: '• أوميغا 3 (أسماك، زيت زيتون، أفوكادو)\n• شرب 2.5-3 لتر ماء يوميًا\n• فيتامين E و C',
            whitening: '• فيتامين C بتركيز منخفض 10%\n• حمض اللاكتيك لتفتيح تدريجي\n• نياسيناميد مع سيراميد',
            precautions: '• تجنب المنتجات المحتوية على كحول\n• استخدام جهاز ترطيب الغرفة\n• عدم الإفراط في التقشير'
        }
    },
    'الندوب والجدرة': {
        icon: '📍',
        price: '79',
        treatments: {
            cleanser: '• غسول لطيف مع حمض الجليكوليك 5%\n• غسول مرطب',
            morningRoutine: '• تونر فيتامين C\n• سيروم سيليكون موضعي للندوب\n• مرطب مع نياسيناميد\n• واقي شمس SPF 50',
            eveningRoutine: '• غسول لطيف\n• سيروم رتينويدات (لتحفيز الكولاجين)\n• كريم سيليكون للندوب\n• مرطب مغذي',
            exfoliants: '• حمض الجليكوليك 10% أسبوعيًا\n• تجنب التقشير الميكانيكي العنيف',
            procedures: '• حقن كورتيكوستيرويد للجدرة\n• ليزر كسوري (Fractional Laser)\n• ميكرونيدلينغ\n• تقشير كيميائي عميق بحذر',
            diet: '• فيتامين C لتكوين الكولاجين\n• بروتينات عالية الجودة\n• زنك ومضادات أكسدة',
            whitening: '• أزيلايك أسيد لتفتيح الندوب الملتهبة\n• فيتامين C لتوحيد اللون',
            precautions: '• عدم التعرض للشمس أثناء العلاج\n• استخدام واقي شمس قوي\n• متابعة مع طبيب متخصص'
        }
    },
    'احمرار والتهاب (وردية)': {
        icon: '🔥',
        price: '59',
        treatments: {
            cleanser: '• ماء ميسيلار للبشرة الحساسة\n• غسول زيتي خالٍ من العطور',
            morningRoutine: '• تونر مهدئ (ماء حرارى، بانثينول)\n• سيروم مهدئ (سنتيللا، نياسيناميد منخفض)\n• مرطب غني بالسيراميد\n• واقي شمس معدني 100%',
            eveningRoutine: '• غسول مهدئ\n• سيروم ترميمي (بانثينول، سنتيللا)\n• مرطب كثيف مهدئ\n• كريم حاجز عند الحاجة',
            exfoliants: '• PHA (حمض الجلوكونولاكتون) كل 2-3 أسابيع\n• قناع مهدئ (ألوفيرا، سنتيللا)',
            procedures: '• ليزر وعائي (Vbeam، IPL) لتقليل الاحمرار\n• ضوء LED أحمر للتهدئة',
            diet: '• تجنب الأطعمة الحارة والكحول والكافيين\n• مضادات الالتهاب (كركم، زنجبيل)\n• أوميغا 3',
            whitening: '• أزيلايك أسيد 10% مع مهدئات\n• فيتامين C مستقر بتركيز منخفض',
            precautions: '• تجنب المحفزات (حرارة، شمس، توتر)\n• استخدام منتجات خالية من العطور والكحول\n• اختبار حساسية قبل أي منتج'
        }
    }
};

// ============================================================
// 1. تحميل الأسئلة
// ============================================================
async function loadQuestions() {
    try {
        const response = await fetch(`${API_URL}?action=getQuestions`);
        const data = await response.json();
        if (data.status === 'success' && data.questions) {
            questions = data.questions;
            renderCurrentQuestion();
            updateSidebarStats();
        } else {
            throw new Error('Failed to load questions');
        }
    } catch (error) {
        console.error(error);
        document.getElementById('quizArea').innerHTML = '<div class="error-message" style="text-align:center;padding:40px;">حدث خطأ في تحميل الأسئلة</div>';
    }
}

// ============================================================
// 2. عرض السؤال الحالي
// ============================================================
function renderCurrentQuestion() {
    const question = questions[currentQuestionIndex];
    if (!question) return;

    const savedAnswer = userAnswers[currentQuestionIndex];
    const optionsHtml = question.options.map((opt, idx) => `
        <div class="option ${savedAnswer === idx ? 'selected' : ''}" onclick="selectOption(${idx})">
            <input type="radio" name="question" value="${idx}" ${savedAnswer === idx ? 'checked' : ''}>
            <label>${opt.text}</label>
        </div>
    `).join('');

    document.getElementById('questionsContainer').innerHTML = `
        <div class="question-card">
            <div class="question-text">
                <span style="background:#e8b86b; color:white; padding:4px 12px; border-radius:20px; margin-left:12px;">${currentQuestionIndex+1}/${questions.length}</span>
                ${question.text}
            </div>
            <div class="options-grid">${optionsHtml}</div>
        </div>
    `;

    const isLast = currentQuestionIndex === questions.length - 1;
    document.getElementById('nextBtn').style.display = isLast ? 'none' : 'block';
    document.getElementById('submitBtn').style.display = isLast ? 'block' : 'none';
}

// ============================================================
// 3. اختيار خيار
// ============================================================
function selectOption(optionIndex) {
    document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
    const selectedDiv = document.querySelectorAll('.option')[optionIndex];
    if (selectedDiv) selectedDiv.classList.add('selected');
    const radio = document.querySelector(`input[value="${optionIndex}"]`);
    if (radio) radio.checked = true;
}

// ============================================================
// 4. التنقل وحفظ الإجابات
// ============================================================
document.getElementById('nextBtn').addEventListener('click', () => {
    const selected = document.querySelector('input[name="question"]:checked');
    if (!selected) { alert('الرجاء اختيار إجابة'); return; }
    
    const selectedIndex = parseInt(selected.value);
    userAnswers[currentQuestionIndex] = selectedIndex;
    const type = questions[currentQuestionIndex].options[selectedIndex].type;
    if (type) userScores[type] = (userScores[type] || 0) + 1;
    
    updateSidebarStats();
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderCurrentQuestion();
    }
});

// ============================================================
// 5. عرض نتيجة التحليل مع أزرار المشاكل
// ============================================================
document.getElementById('submitBtn').addEventListener('click', async () => {
    const selected = document.querySelector('input[name="question"]:checked');
    if (!selected) { alert('الرجاء اختيار إجابة'); return; }
    
    const selectedIndex = parseInt(selected.value);
    userAnswers[currentQuestionIndex] = selectedIndex;
    const type = questions[currentQuestionIndex].options[selectedIndex].type;
    if (type) userScores[type] = (userScores[type] || 0) + 1;
    
    currentSkinType = determineSkinTypeWithSensitive();
    
    document.getElementById('quizArea').style.display = 'none';
    document.getElementById('loadingArea').style.display = 'block';
    
    currentTreatmentPlan = await fetchTreatmentPlan(currentSkinType);
    await saveUserHistory(currentSkinType);
    
    // عرض صفحة اختيار المشكلة
    document.getElementById('loadingArea').style.display = 'none';
    document.getElementById('problemSelectionArea').style.display = 'block';
    displayProblemSelection();
});

// ============================================================
// 6. عرض أزرار المشاكل
// ============================================================
function displayProblemSelection() {
    const problemsHtml = Object.entries(problemsDatabase).map(([name, data]) => `
        <button class="problem-btn" onclick="selectProblem('${name}')">
            ${data.icon} ${name}
            <span style="font-size:12px; background:rgba(0,0,0,0.1); padding:2px 8px; border-radius:20px; margin-right:8px;">${data.price} ر.س</span>
        </button>
    `).join('');
    
    document.getElementById('resultContent').innerHTML = `
        <div class="result-header" style="background: linear-gradient(135deg, #fff5ea, #fef5e8); border-radius:28px; padding:32px; text-align:center; margin-bottom:28px;">
            <h2><i class="fas fa-chart-pie"></i> نتيجة تحليل بشرتك</h2>
            <div style="font-size:32px; font-weight:800; background:linear-gradient(135deg, #e8b86b, #b87c4e); -webkit-background-clip:text; background-clip:text; color:transparent; margin:16px 0;">${currentSkinType}</div>
            <p>بناءً على إجاباتك، تم تحديد نوع بشرتك بنجاح</p>
        </div>
        
        <div style="margin-bottom: 24px;">
            <h3 style="color:#b87c4e; margin-bottom: 16px;"><i class="fas fa-list"></i> اختر المشكلة التي تعاني منها للحصول على خطة علاجية متكاملة:</h3>
            <div class="problems-grid">
                ${problemsHtml}
            </div>
        </div>
        
        <div style="background: rgba(232,184,107,0.1); border-radius: 20px; padding: 20px; text-align: center;">
            <i class="fas fa-lock" style="color: #e8b86b; font-size: 24px;"></i>
            <p style="color: #a8886e; margin-top: 8px;">الخطط العلاجية متاحة بعد اختيار المشكلة وإتمام الدفع</p>
        </div>
    `;
}

// ============================================================
// 7. اختيار مشكلة وفتح نافذة الدفع
// ============================================================
window.selectProblem = function(problemName) {
    selectedProblem = problemName;
    const problemData = problemsDatabase[problemName];
    
    // تحديث نافذة الدفع بمعلومات المشكلة
    const modal = document.getElementById('paymentModal');
    const paymentCard = modal.querySelector('.payment-card');
    paymentCard.innerHTML = `
        <i class="fas fa-crown" style="font-size: 48px; color: #d4af37; margin-bottom: 16px;"></i>
        <h2 style="color: #b87c4e;">${problemData.icon} ${problemName}</h2>
        <p style="color: #a8886e; margin: 8px 0;">خطة علاجية متكاملة مخصصة لبشرتك (${currentSkinType})</p>
        <div style="background: #f0e4d4; border-radius: 20px; padding: 16px; margin: 16px 0;">
            <span style="font-size: 32px; font-weight: 800; color: #b87c4e;">${problemData.price} ر.س</span>
            <span style="color: #a8886e;">/ مرة واحدة</span>
        </div>
        <div class="payment-options">
            <div class="payment-method" onclick="simulatePayment()">
                <i class="fab fa-cc-visa" style="font-size: 32px; color: #1a1f71;"></i>
                <span style="flex:1; text-align:right;">بطاقة ائتمان / مدى</span>
                <i class="fas fa-chevron-left"></i>
            </div>
            <div class="payment-method" onclick="simulatePayment()">
                <i class="fab fa-apple-pay" style="font-size: 32px;"></i>
                <span style="flex:1; text-align:right;">Apple Pay</span>
                <i class="fas fa-chevron-left"></i>
            </div>
            <div class="payment-method" onclick="simulatePayment()">
                <i class="fab fa-google-pay" style="font-size: 32px;"></i>
                <span style="flex:1; text-align:right;">Google Pay</span>
                <i class="fas fa-chevron-left"></i>
            </div>
            <div class="payment-method" onclick="simulatePayment()">
                <i class="fas fa-mobile-alt" style="font-size: 32px;"></i>
                <span style="flex:1; text-align:right;">STC Pay / تحويل</span>
                <i class="fas fa-chevron-left"></i>
            </div>
        </div>
        <button class="btn btn-secondary" onclick="closePaymentModal()" style="width:100%; margin-top:16px;">إلغاء</button>
    `;
    
    modal.style.display = 'flex';
};

// ============================================================
// 8. محاكاة الدفع وعرض العلاج
// ============================================================
window.simulatePayment = function() {
    closePaymentModal();
    
    // عرض شاشة التحميل
    document.getElementById('problemSelectionArea').style.display = 'none';
    document.getElementById('loadingArea').style.display = 'block';
    document.getElementById('loadingArea').innerHTML = `
        <div class="spinner"></div>
        <p style="color: #b87c4e;">تم إتمام الدفع بنجاح! جاري تحضير خطتك العلاجية...</p>
    `;
    
    setTimeout(() => {
        document.getElementById('loadingArea').style.display = 'none';
        document.getElementById('treatmentArea').style.display = 'block';
        displayTreatmentPlan();
    }, 1500);
};

// ============================================================
// 9. عرض الخطة العلاجية
// ============================================================
function displayTreatmentPlan() {
    const problemData = problemsDatabase[selectedProblem];
    if (!problemData) return;
    
    const formatList = (text) => {
        if (!text) return '<li>لا توجد معلومات</li>';
        return text.split('\n').map(line => line.trim() ? `<li>${line.trim().replace(/^•/, '').trim()}</li>` : '').join('');
    };
    
    const sections = [
        { title: '🧼 نوع الغسول المناسب', key: 'cleanser' },
        { title: '☀️ الروتين الصباحي', key: 'morningRoutine' },
        { title: '🌙 الروتين المسائي', key: 'eveningRoutine' },
        { title: '🔬 المقشرات والعلاجات الدورية', key: 'exfoliants' },
        { title: '🏥 العلاجات الإجرائية (العيادة)', key: 'procedures' },
        { title: '🥗 النظام الغذائي المساعد', key: 'diet' },
        { title: '✨ علاج التفتيح المرافق', key: 'whitening' },
        { title: '⚠️ الاحتياطات الخاصة', key: 'precautions' }
    ];
    
    const treatmentHtml = sections.map(section => `
        <div class="treatment-section">
            <h3><i class="fas fa-star"></i> ${section.title}</h3>
            <ul>${formatList(problemData.treatments[section.key])}</ul>
        </div>
    `).join('');
    
    document.getElementById('treatmentContent').innerHTML = `
        <div class="result-header" style="background: linear-gradient(135deg, #fff5ea, #fef5e8); border-radius:28px; padding:32px; text-align:center; margin-bottom:28px;">
            <span style="font-size: 48px;">${problemData.icon}</span>
            <h2 style="color: #b87c4e; margin-top: 12px;">${selectedProblem}</h2>
            <div style="background: linear-gradient(135deg, #e8b86b, #b87c4e); color:white; padding:8px 20px; border-radius:40px; display:inline-block; margin:16px 0;">
                <i class="fas fa-spa"></i> مخصص لبشرتك: ${currentSkinType}
            </div>
            <p>خطة علاجية متكاملة معتمدة على أحدث البروتوكولات الطبية</p>
        </div>
        ${treatmentHtml}
        <div style="background: linear-gradient(135deg, #e8b86b20, #b87c4e20); border-radius: 20px; padding: 20px; text-align: center; margin-top: 20px;">
            <i class="fas fa-heart" style="color: #e8b86b;"></i>
            <p style="color: #6b4e2e; margin-top: 8px;">تم إرسال الخطة العلاجية إلى بريدك الإلكتروني</p>
            <p style="color: #a8886e; font-size: 12px;">للحصول على أفضل النتائج، يرجى الالتزام بالروتين الموصى به لمدة 8 أسابيع</p>
        </div>
    `;
}

// ============================================================
// 10. دوال مساعدة
// ============================================================
function determineSkinTypeWithSensitive() {
    let maxScore = 0;
    let baseType = 'عادية';
    const sensitiveScore = userScores['حساسة'];
    
    for (const [type, score] of Object.entries(userScores)) {
        if (type !== 'حساسة' && score > maxScore) {
            maxScore = score;
            baseType = type;
        }
    }
    
    if (sensitiveScore >= 3) return `حساسة-${baseType}`;
    return baseType;
}

function updateSidebarStats() {
    const total = Object.values(userScores).reduce((a, b) => a + b, 0);
    document.getElementById('progressPercent').innerText = Math.round((total / questions.length) * 100) + '%';
    document.getElementById('scoreOily').innerText = userScores['دهنية'];
    document.getElementById('scoreDry').innerText = userScores['جافة'];
    document.getElementById('scoreCombination').innerText = userScores['مختلطة'];
    document.getElementById('scoreNormal').innerText = userScores['عادية'];
    document.getElementById('scoreSensitive').innerText = userScores['حساسة'];
    
    document.getElementById('barOily').style.width = (userScores['دهنية'] / 10 * 100) + '%';
    document.getElementById('barDry').style.width = (userScores['جافة'] / 10 * 100) + '%';
    document.getElementById('barCombination').style.width = (userScores['مختلطة'] / 10 * 100) + '%';
    document.getElementById('barNormal').style.width = (userScores['عادية'] / 10 * 100) + '%';
    document.getElementById('barSensitive').style.width = (userScores['حساسة'] / 10 * 100) + '%';
}

async function fetchTreatmentPlan(skinType) {
    try {
        const response = await fetch(`${API_URL}?action=getTreatment&skinType=${encodeURIComponent(skinType)}`);
        const data = await response.json();
        if (data.status === 'success') return data.treatmentPlan;
        return getFallbackPlan(skinType);
    } catch (error) {
        return getFallbackPlan(skinType);
    }
}

function getFallbackPlan(skinType) {
    const base = skinType.includes('-') ? skinType.split('-')[1] : skinType;
    const plans = {
        'دهنية': { cleanser: '• غسول رغوي بحمض الساليسيليك', morningRoutine: '• تونر مقشر\n• سيروم نياسيناميد', eveningRoutine: '• رتينويدات', exfoliants: '• BHA أسبوعيًا', procedures: '• تقشير كيميائي', diet: '• تقليل السكريات', whitening: '• أزيلايك أسيد', precautions: '• واقي شمس' },
        'جافة': { cleanser: '• غسول كريمي', morningRoutine: '• حمض الهيالورونيك\n• مرطب غني', eveningRoutine: '• مرطب ليلي', exfoliants: '• حمض اللاكتيك', procedures: '• حقن حمض الهيالورونيك', diet: '• أوميغا 3', whitening: '• فيتامين C', precautions: '• تجنب الكحول' },
        'مختلطة': { cleanser: '• غسول جل لطيف', morningRoutine: '• نياسيناميد', eveningRoutine: '• رتينويدات على T-Zone', exfoliants: '• حمض اللاكتيك', procedures: '• تقشير متعدد', diet: '• بروتينات خالية', whitening: '• فيتامين C', precautions: '• مرطبين مختلفين' },
        'عادية': { cleanser: '• غسول لطيف', morningRoutine: '• فيتامين C\n• واقي شمس', eveningRoutine: '• نياسيناميد', exfoliants: '• حمض اللاكتيك', procedures: '• تقشير سنوي', diet: '• مضادات أكسدة', whitening: '• فيتامين C', precautions: '• واقي شمس' },
        'حساسة': { cleanser: '• ماء ميسيلار', morningRoutine: '• تونر مهدئ\n• واقي شمس معدني', eveningRoutine: '• سيروم بانثينول', exfoliants: '• PHA', procedures: '• ليزر وعائي', diet: '• تجنب المحفزات', whitening: '• أزيلايك 10%', precautions: '• اختبار حساسية' }
    };
    return plans[base] || plans['عادية'];
}

async function saveUserHistory(skinType) {
    try {
        await fetch(API_URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ action: 'saveHistory', skinType, scores: userScores, answers: userAnswers, timestamp: new Date().toISOString() }) });
    } catch(e) { console.error(e); }
}

function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}

// أزرار التنقل
document.getElementById('backToQuizBtn')?.addEventListener('click', () => {
    location.reload();
});

document.getElementById('backToProblemsBtn')?.addEventListener('click', () => {
    document.getElementById('treatmentArea').style.display = 'none';
    document.getElementById('problemSelectionArea').style.display = 'block';
    displayProblemSelection();
});

document.getElementById('printTreatmentBtn')?.addEventListener('click', () => {
    window.print();
});

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', () => loadQuestions());