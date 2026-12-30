// A permutation of the alphabet is computed from the *observed* prefix.
// All inference is integer-only. Binary rows have the form n, key[n], m, symbols[m].
typedef unsigned char byte;
typedef unsigned long long u64;
#define SIZE (1u<<20)
#define STARTS 128
#define DEPTH 24
static byte model[12<<20], page[4096], bits[32768], labels[256], ranks[256];
static unsigned slots[SIZE], used[256], tick;
static u64 swaps[STARTS];
byte *corpus(void){return model;}
int capacity(void){return sizeof(model);}
byte *buffer(void){return page;}
byte *code(void){return bits;}
static unsigned mix(unsigned h,byte b){return (h^b)*16777619u;}
static byte *lookup(unsigned h,byte *end,int n,int insert){
    unsigned j=(h^(h>>16))&(SIZE-1);
    while(slots[j]){
        byte *p=model+slots[j];
        if(*p==n){
            int i=0;
            while(i<n && p[1+i]==end[i-n])i++;
            if(i==n)return p+1+n;
        }
        j=(j+1)&(SIZE-1);
    }
    if(insert)slots[j]=insert;
    return 0;
}
static unsigned generation;
static unsigned selected[256];
static byte choices[256];
static int count;
static void offer(byte c){
    if(selected[c]!=generation){
        selected[c]=generation;
        choices[count++]=c;
    }
}
static byte predict(byte *end,int len,int encode,byte value,int special){
    generation++;
    count=0;
    if(special>=0)offer((byte)special);
    byte *rows[DEPTH+1];
    int depth=len<DEPTH?len:DEPTH;
    unsigned hash=2166136261u;
    for(int n=0;n<=depth;n++){
        if(n)hash=mix(hash,end[-n]);
        rows[n]=lookup(hash,end,n,0);
    }
    for(int n=depth;n>=0;n--){
        byte *p=rows[n];
        if(p)for(int j=1;j<=*p;j++)offer(p[j]);
    }
    int wanted=ranks[value];
    if(!encode && wanted<count)return choices[wanted];
    if(encode && selected[value]==generation){
        for(int j=0;j<count;j++)if(choices[j]==value)return labels[j];
    }
    for(int c=0;c<256;c++)if(selected[c]!=generation){
        if(encode?c==value:count==wanted)return encode?labels[count]:c;
        count++;
    }
    return 0;
}
// Give common initial phrases equally priced codes. Swapping on encoded
// prefixes keeps the mapping bijective even if targets overlap.
static u64 swap(u64 x,int reverse,int count){
    for(int j=0;j<count;j++){
        int i=reverse?count-1-j:j;
        if(x==swaps[i])x=i;
        else if(x==(u64)i)x=swaps[i];
    }
    return x;
}
int train(int length){
    if(length<1028 || model[0]!='B'||model[1]!='B'||model[2]!=2)return 0;
    unsigned rows=0;
    for(int off=1028;off<length;){
        int n=model[off];
        if(n>DEPTH||off+n+2>length||++rows>SIZE*3/4)return 0;
        byte *p=model+off+1;
        unsigned h=2166136261u;
        for(int j=n-1;j>=0;j--)h=mix(h,p[j]);
        if(lookup(h,p+n,n,off))return 0;
        off+=2+n+p[n];
        if(off>length)return 0;
    }
    int i=0;
    for(int k=0;k<=8;k++)for(int j=0;j<256;j++)
        if(__builtin_popcount(j)==k){labels[i]=j;ranks[j]=i++;}
    for(i=0;i<STARTS;i++){
        byte *p=model+4+8*i;
        u64 v=0;
        for(int j=0;j<8;j++)v|=(u64)predict(p+j,j,1,p[j],-1)<<(8*j);
        swaps[i]=swap(v,0,i);
        if(swaps[i]<(u64)i)return 0;
    }
    return 1;
}
static void set(int i,byte value){
    for(int j=0;j<8;j++)bits[8*i+j]=(value>>j)&1;
}
static byte get(int i){
    byte value=0;
    for(int j=0;j<8;j++)value|=bits[8*i+j]<<j;
    return value;
}
void transduce(int encode){
    u64 initial=0;
    if(!encode){
        for(int i=0;i<8;i++)initial|=(u64)get(i)<<(8*i);
        initial=swap(initial,1,STARTS);
    }
    for(int i=0;i<8;i++){
        if(encode)initial|=(u64)predict(page+i,i,1,page[i],-1)<<(8*i);
        else page[i]=predict(page+i,i,0,initial>>(8*i),-1);
    }
    if(encode){
        initial=swap(initial,0,STARTS);
        for(int i=0;i<8;i++)set(i,initial>>(8*i));
    }
    unsigned history=2166136261u;
    for(int i=0;i<8;i++)history=mix(history,page[i]);
    // At a paragraph boundary, derive the next opening from the actual
    // history. Do not reuse one within a page until exhausting the set.
    tick++;
    int next=-1, start=0;
    for(int s=0;s<STARTS;s++){
        int j=0;
        while(j<8 && page[j]==model[4+s*8+j])j++;
        if(j==8)used[s]=tick;
    }
    for(int i=8;i<4096;i++){
        if(page[i-1]==33 && page[i-2]==33){
            start=i;
            int s=(history^(history>>16))%STARTS;
            for(int j=0;j<STARTS && used[s]==tick;j++)s=(s+1)%STARTS;
            used[s]=tick;
            next=4+8*s;
        }
        int special=next<0?-1:model[next+i-start];
        if(page[i-1]==0 && page[i-2]==0)special=0;
        byte a=predict(page+i,i-start,encode,encode?page[i]:get(i),special);
        if(encode)set(i,a);else page[i]=a;
        if(next>=0 && (page[i]!=special || i-start==7))next=-1;
        history=mix(history,page[i]);
    }
}
