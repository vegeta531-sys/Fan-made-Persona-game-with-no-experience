// Asset compiler for the original project. Run from the Game directory.
import Foundation
import CoreGraphics
import ImageIO
let here = URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let fm=FileManager.default
func load(_ path:String)->CGImage {
    let src=CGImageSourceCreateWithURL(here.appendingPathComponent("../"+path) as CFURL,nil)!
    return CGImageSourceCreateImageAtIndex(src,0,nil)!
}
func generated(_ prefix:String)->CGImage {
    let dir=here.appendingPathComponent("../generated_images")
    let file=try! fm.contentsOfDirectory(atPath:dir.path).first{$0.hasPrefix("exec-"+prefix)}!
    return load("generated_images/"+file)
}
func save(_ im:CGImage,_ key:String,_ sprite:Bool=false){
    let url=here.appendingPathComponent("art/"+key+(sprite ? ".png" : ".jpg"))
    let dest=CGImageDestinationCreateWithURL(url as CFURL,(sprite ? "public.png" : "public.jpeg") as CFString,1,nil)!
    CGImageDestinationAddImage(dest,im,[kCGImageDestinationLossyCompressionQuality:0.91] as CFDictionary)
    precondition(CGImageDestinationFinalize(dest))
}
func quarter(_ im:CGImage,_ j:Int,_ pad:Int=4)->CGImage{
    let w=im.width/2,h=im.height/2
    return im.cropping(to:CGRect(x:j%2*w+pad,y:j/2*h+pad,width:w-pad*2,height:h-pad*2))!
}
// Engine chroma key for white-backed dialogue sprites. Preserve interior highlights.
func sprite(_ im:CGImage,_ name:String,_ limit:Int=880){
    let h=min(im.height,limit),w=im.width*h/im.height
    let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.interpolationQuality = .high
    ctx.draw(im,in:CGRect(x:0,y:0,width:w,height:h))
    let p=ctx.data!.assumingMemoryBound(to:UInt8.self)
    var q=[Int](),seen=[Bool](repeating:false,count:w*h)
    func key(_ i:Int){
        if seen[i]{return};seen[i]=true
        let j=i*4
        let lo=min(p[j],p[j+1],p[j+2])
        if lo>=232 && (Int(max(p[j],p[j+1],p[j+2]))-Int(lo)<16 || lo>=245) {
            q.append(i)
            p[j]=0;p[j+1]=0;p[j+2]=0;p[j+3]=0
        }
    }
    for x in 0..<w{key(x);key((h-1)*w+x)}
    for y in 0..<h{key(y*w);key(y*w+w-1)}
    if ["wisp","grief","shuck","jivaka"].contains(name) {
        for i in 0..<(w*h) where min(p[4*i],p[4*i+1],p[4*i+2])>=251 {key(i)}
    }
    while let i=q.popLast(){
        if i>=w{key(i-w)};if i<w*(h-1){key(i+w)}
        if i%w>0{key(i-1)};if i%w<w-1{key(i+1)}
    }
    // Compact palette for the handheld/offline build.
    for i in 0..<(w*h) where p[4*i+3] != 0 {
        for d in 0...2{p[i*4+d] = p[i*4+d] & 248}
    }
    save(ctx.makeImage()!,name,true)
}
save(generated("80670d52"),"cover")
for (id,keys) in [("23e9d650",["alley","glove","ward","glass"]),("30596db8",["flat","campus","library","carnival"]),("e106fe30",["street","door","vault","rail"])]{
    let im=generated(id)
    for i in 0...3{save(quarter(im,i),keys[i])}
}
let spirits=generated("8d2572cf")
for (i,name) in ["wisp","grief","jivaka","shuck"].enumerated(){sprite(quarter(spirits,i,1),name)}
let cast=[
 "doc":"01-doctor-real-world","mask":"01-doctor-other-world","kit":"02-best-friend-real-world","wolf":"02-best-friend-other-world","wren":"03-navigator-real-world","fox":"04-fox-mascot","kofi":"05-station-guy-real-world","mina":"07-fashion-girl-other-world","rose":"08-whitechapel-girl-real-world","vale":"11-course-director-real-world","alf":"13-flatmate","att":"15-theatre-attendant-v2"
]
for (key,file) in cast{sprite(load("Character Designs/Portraits/"+file+".png"),key)}
for (index,key) in [0:"london",1:"carriage",2:"pulse",3:"coffee",4:"listen",6:"photo",14:"lily",16:"theatre",17:"lamp",18:"hush",19:"moth",20:"watch",22:"council",23:"match",24:"strike",25:"wings",26:"howl",33:"rooftop",35:"awake"]{
    let n=index>=32 ? 14 : index/4+1
    save(quarter(load(String(format:"Opening/Art/%02d.png",n)),index%4,6),key)
}
save(load("Opening/Art/11.png"),"paper")

