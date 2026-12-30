// Fixed-width bytes are indices in the edition alphabet, never UTF-8 bytes.
typedef unsigned char byte;
static byte books[101][4096], page[4096], mode[65536];
static unsigned head[65536], link[101*4096];
static unsigned short keys[65536], inverse[65536];
byte *corpus(void){return books[0];}
byte *buffer(void){return page;}
void train(void){
    for(int i=0;i<65536;i++) keys[i]=inverse[i]=i;
    for(int b=0;b<101;b++){
        byte *p=books[b];
        int key=p[4095]*256+p[87], old=inverse[key];
        keys[old]=keys[b];
        inverse[keys[b]]=old;
        keys[b]=key;
        inverse[key]=b;
        for(int i=2;i<4096;i++){
            int ctx=p[i-2]*256+p[i-1];
            int idx=b*4096+i;
            link[idx]=head[ctx];
            head[ctx]=idx;
        }
    }
    static unsigned counts[256];
    for(int ctx=0;ctx<65536;ctx++){
        // Count each context separately.
        // Break ties by the lower character index.
        for(int j=head[ctx];j;j=link[j]) counts[books[j/4096][j%4096]]++;
        for(int j=head[ctx];j;j=link[j]){
            byte x=books[j/4096][j%4096];
            byte best=mode[ctx];
            if(counts[x]>counts[best] || (counts[x]==counts[best] && x<best)) mode[ctx]=x;
        }
        for(int j=head[ctx];j;j=link[j]) counts[books[j/4096][j%4096]]=0;
    }
}
// Encode and decode follow identical contexts. Corrections live in Z/256.
int transduce(int encode,int seed){
    if(encode) seed=inverse[page[4095]*256+page[87]];
    else { page[4095]=keys[seed]>>8; page[87]=keys[seed]; }
    byte *story=books[seed%101];
    int ctx=0;
    for(int i=0;i<4095;i++){
        byte value=page[i];
        if(i!=87){
            int predicted=(i%16<2 || ctx==story[i-2]*256+story[i-1]) ? story[i] : mode[ctx];
            if(encode) page[i]=value-predicted;
            else value=page[i]=value+predicted;
        }
        ctx=(ctx*256+value)&65535;
    }
    return seed;
}
