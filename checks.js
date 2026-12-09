// Код тапсырмаларының тексеру ережелері (кілт = "тақырып:индекс"). Тексерілетін код: түсініктемесіз, бос орынсыз.
const R=(l,r)=>[l,r],cnt=(c,s)=>(c.match(new RegExp(s,"g"))||[]).length;
const IN=R("#include <iostream>",/#include<iostream>/),MAIN=R("int main() { ... }",/intmain\(\)\{/),CIN=R("cin >> (енгізу)",/cin>>/),COUT=R("cout << (шығару)",/cout<</),
FOR=R("for циклі",/for\(/),CIN2=R("екі санды енгізу: cin >> a >> b",/cin>>\w+>>\w+|cin>>\w+;.*cin>>\w+/),
ARR=R("массив жариялау: int A[100];",/\w+\[\w+\];/),AIN=R("cin >> A[i] (массивті енгізу)",/cin>>\w+\[\w+\]/),
NF=R("қабатасқан for (i және j)",c=>cnt(c,"for\\(")>=2),CALL=f=>R("main ішінде "+f+"() шақыру",c=>cnt(c,f+"\\(")>=2);
const CK_CS={
"7:0":[IN,MAIN,CIN2,R("қосынды: a + b",/\w+\+\w+/),R("айырма: a - b",/\w+-\w+/),R("көбейтінді: a * b",/\w+\*\w+/),COUT],
"7:1":[IN,MAIN,CIN2,R("ауданы: a * b",/\w+\*\w+/),R("периметрі: 2 * (a + b)",/2\*\(\w+\+\w+\)|\(\w+\+\w+\)\*2|2\*\w+\+2\*\w+/),COUT],
"7:2":[IN,MAIN,CIN,R("жұп/тақ тексеру: n % 2 == 0",/\w+%2(==|!=)[01]/),R("if шарты",/if\(/),R("else (немесе екінші if)",/else|if\(.*if\(/),COUT],
"8:0":[CIN,R("салыстыру: if (a > b)",/if\(\w+[<>]=?\w+\)/),R("else",/else/),COUT],
"8:1":[CIN,R("else if тізбегі",/elseif\(/),R("90, 75, 50 шектері",c=>/90/.test(c)&&/75/.test(c)&&/50/.test(c)),R("\"A\", \"B\", \"C\", \"F\" бағалары",c=>["A","B","C","F"].every(x=>c.includes('"'+x))),COUT],
"8:2":[CIN,R("switch (n) {",/switch\(\w+\)\{/),R("case 1: ... case 7:",c=>[1,2,3,4,5,6,7].every(k=>c.includes("case"+k+":"))),R("break;",/break;/),R("default: (қате хабарлама)",/default:/),COUT],
"9:0":[CIN,R("for (int i = 1; i <= n; i++)",/for\(\w+=1;\w+(<=\w+|<\w+\+1);/),COUT],
"9:1":[CIN,FOR,R("қосындыға қосу: sum += i",/(\w+)\+=\w+|(\w+)=\2\+\w+/),R("sum бастапқы мәні 0",/\w+=0;/),COUT],
"9:2":[CIN,R("while циклі",/while\(/),R("көбейту: n * i",/\w+\*\w+/),R("санауышты арттыру: i++",/\+\+|\+=1|=\w+\+1;/),R("10-ға дейін",/10/),COUT],
"10:0":[ARR,R("екі for циклі",c=>cnt(c,"for\\(")>=2),AIN,R("cout << A[i]",/cout<<\w+\[\w+\]/)],
"10:1":[ARR,FOR,AIN,R("қосынды: sum += A[i]",/\w+\+=\w+\[\w+\]|(\w+)=\1\+\w+\[\w+\]/),COUT],
"10:2":[ARR,FOR,AIN,R("салыстыру: if (A[i] > max)",/if\(\w+\[\w+\][<>]=?\w+\)|if\(\w+[<>]=?\w+\[\w+\]\)/),R("max бастапқы мәні A[0]",/=\w+\[0\]/),COUT],
"12:0":[R("a[i][j]",/\w+\[\w+\]\[\w+\]/),R("қабатасқан for (енгізу және шығару үшін 2 жұп)",c=>cnt(c,"for\\(")>=4),R("cin >> a[i][j]",/cin>>\w+\[\w+\]\[\w+\]/),R("cout << a[i][j]",/cout<<\w+\[\w+\]\[\w+\]/),R("endl (жаңа жолға көшу)",/endl|"\\n"/)],
"12:1":[NF,R("қосынды: sum += a[i][j]",/\+=\w+\[\w+\]\[\w+\]|(\w+)=\1\+\w+\[\w+\]\[\w+\]/),COUT],
"12:2":[FOR,R("диагональ: if (i == j) немесе a[i][i]",/if\(\w+==\w+\)|\[(\w+)\]\[\1\]/),COUT],
"13:0":[R("#include <cstring>",/#include<cstring>/),R("char массиві: char s[100];",/char\w+\[\d+\]/),CIN,R("strlen()",/strlen\(/),COUT],
"13:1":[R("cin.getline(...)",/cin\.getline\(/),R("цикл (for/while)",/for\(|while\(/),R("'a' әрпімен салыстыру",/=='a'/),R("санауыш: k++",/\+\+|\+=1/),COUT],
"13:2":[R("toupper()",/toupper\(/),R("цикл (for/while)",/for\(|while\(/),R("char массиві",/char\w+\[\d+\]/),COUT],
"14:0":[R("int sumNumbers(int a, int b) {",/intsumNumbers\(int\w+,int\w+\)\{/),R("return a + b;",/return\w+\+\w+;/),CALL("sumNumbers"),MAIN],
"14:1":[R("double square(double x) {",/doublesquare\(double\w+\)\{/),R("return x * x;",/return(\w+)\*\1;|returnpow\(/),CALL("square")],
"14:2":[R("int getMax(int a, int b) {",/intgetMax\(int\w+,int\w+\)\{/),R("салыстыру: if (a > b) немесе ?:",/if\(\w+[<>]=?\w+\)|\w+[<>]=?\w+\?/),R("return",/return/),CALL("getMax")]
};
